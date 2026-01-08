import { NextResponse } from "next/server";

type Condition = "좋음" | "시듦" | "곰팡이 의심" | "확실하지 않음";

function stripJsonFence(s: string) {
  const t = s.trim();
  if (t.startsWith("```")) {
    return t.replace(/^```[a-zA-Z]*\n?/, "").replace(/```$/, "").trim();
  }
  return t;
}

// Responses API 원본 응답에서 output_text 추출
function extractOutputText(data: any): string {
  const output = Array.isArray(data?.output) ? data.output : [];
  for (const item of output) {
    if (item?.type === "message" && Array.isArray(item?.content)) {
      const parts = item.content
        .filter((c: any) => c?.type === "output_text" && typeof c?.text === "string")
        .map((c: any) => c.text);
      const joined = parts.join("\n").trim();
      if (joined) return joined;
    }
  }
  const maybe = typeof data?.output_text === "string" ? data.output_text.trim() : "";
  return maybe || "";
}

function toCondition(v: any): Condition {
  return v === "좋음" || v === "시듦" || v === "곰팡이 의심" || v === "확실하지 않음"
    ? v
    : "확실하지 않음";
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { ok: false, error: "서버에 OPENAI_API_KEY가 설정되지 않았습니다." },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => null);

    const flowerType: string = typeof body?.flowerType === "string" ? body.flowerType : "알 수 없습니다";
    const condition: Condition = toCondition(body?.condition);
    const count: string = typeof body?.count === "string" ? body.count : "대략 알 수 없습니다";

    // ✅ 중요: 시세 데이터가 없으므로 “정확한 시세”는 알 수 없음 → 앱 정책 기반으로 제안
    const prompt = `
너는 "꽃다발 재유통" 앱의 가격 추천 도우미야.
외부 시세/실제 거래 데이터를 모르는 상태이므로, '정확한 시세'를 단정하지 말고
앱 내부 정책(대략 범위)로만 가격을 제안해.

입력:
- 꽃 종류: ${flowerType}
- 상태: ${condition}
- 송이 수: ${count}

출력은 반드시 JSON만:
{
  "price": number,              // 원 단위, 1000원 단위 반올림
  "title": string,              // 판매글 제목(짧게)
  "description": string,        // 판매글 본문(친절, 간단)
  "confidence": 0~1,            // 추정 신뢰도(시세 데이터 없으니 너무 높지 않게)
  "note": string                // '추측입니다' 또는 '확실하지 않음'을 포함한 주의 문구
}

정책(예시):
- 상태 '좋음'이면 기본가를 조금 높게, '시듦'이면 할인, '곰팡이 의심'이면 판매 비추천(0~3000 등 매우 낮게) 또는 기부 유도 문구
- 송이 수를 파싱 못하면 '확실하지 않음'으로 두고 보수적으로 제안
- note에는 반드시 "추측입니다" 또는 "확실하지 않음" 중 하나를 포함해
    `.trim();

    const resp = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: [{ role: "user", content: [{ type: "input_text", text: prompt }] }],
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      return NextResponse.json(
        { ok: false, error: `OpenAI 호출 실패: HTTP ${resp.status}`, detail: errText.slice(0, 800) },
        { status: 500 }
      );
    }

    const data = await resp.json();
    const outputText = extractOutputText(data);

    if (!outputText) {
      return NextResponse.json(
        { ok: false, error: "OpenAI 응답 텍스트가 비어있습니다." },
        { status: 500 }
      );
    }

    let parsed: any = null;
    try {
      parsed = JSON.parse(stripJsonFence(outputText));
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error: "모델이 JSON 형식을 지키지 않았습니다.",
          rawText: outputText.slice(0, 800),
        },
        { status: 500 }
      );
    }

    const priceNum = Number(parsed?.price);
    const price = Number.isFinite(priceNum) ? Math.max(0, Math.round(priceNum / 1000) * 1000) : 0;

    const title = typeof parsed?.title === "string" ? parsed.title : "꽃다발 판매";
    const description =
      typeof parsed?.description === "string" ? parsed.description : "상태 확인 후 거래해요.";
    const confidenceNum = Number(parsed?.confidence);
    const confidence =
      Number.isFinite(confidenceNum) ? Math.max(0, Math.min(1, confidenceNum)) : 0.35;

    const note =
      typeof parsed?.note === "string" ? parsed.note : "확실하지 않음: 시세 데이터 없이 추측입니다.";

    return NextResponse.json({
      ok: true,
      recommendation: { price, title, description, confidence, note },
    });
  } catch (err) {
    console.error("price recommend api error:", err);
    return NextResponse.json({ ok: false, error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}