import { NextResponse } from "next/server";

type Condition = "좋음" | "시듦" | "곰팡이 의심" | "확실하지 않음";

function stripJsonFence(s: string) {
  const t = s.trim();
  if (t.startsWith("```")) {
    return t.replace(/^```[a-zA-Z]*\n?/, "").replace(/```$/, "").trim();
  }
  return t;
}

/**
 * ✅ Responses API 원본 응답(JSON)에서 텍스트만 안전하게 꺼내기
 * - output 배열 안의 message item을 찾고
 * - content[] 중 type === "output_text" 인 text를 이어붙임
 *
 * (문서의 응답 예시 구조 기반) :contentReference[oaicite:1]{index=1}
 */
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

  // 혹시 예외적으로 다른 위치에 있을 수도 있어 fallback (확실하지 않음)
  const maybe = typeof data?.output_text === "string" ? data.output_text.trim() : "";
  if (maybe) return maybe;

  return "";
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const imageDataUrl: string | undefined = body?.imageDataUrl;

    if (!imageDataUrl || typeof imageDataUrl !== "string") {
      return NextResponse.json(
        { ok: false, error: "imageDataUrl이 없습니다." },
        { status: 400 }
      );
    }

    if (!imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json(
        { ok: false, error: "이미지 형식이 올바르지 않습니다(data:image/...)" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { ok: false, error: "서버에 OPENAI_API_KEY가 설정되지 않았습니다." },
        { status: 500 }
      );
    }

    const prompt = `
너는 꽃다발 사진을 분석하는 도우미야.
사진을 보고 아래 JSON 형식으로만 답해. (마크다운/설명/코드블록 금지)

{
  "flowerType": "꽃 종류(예: 장미/튤립/국화/혼합 등). 모르면 '알 수 없습니다'",
  "condition": "좋음|시듦|곰팡이 의심|확실하지 않음 중 하나",
  "count": "대략적인 송이 수(예: '약 15송이'). 모르겠으면 '대략 알 수 없습니다'",
  "confidence": 0~1 사이 숫자(추정 신뢰도)
}

판단 근거는 쓰지 말고 JSON만 출력해.
    `.trim();

    const resp = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: [
          {
            role: "user",
            content: [
              { type: "input_text", text: prompt },
              { type: "input_image", image_url: imageDataUrl },
            ],
          },
        ],
        // 저장 원치 않으면 false로
        // store: false,
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      return NextResponse.json(
        {
          ok: false,
          error: `OpenAI 호출 실패: HTTP ${resp.status}`,
          detail: errText.slice(0, 800),
        },
        { status: 500 }
      );
    }

    const data = await resp.json();

    const outputText = extractOutputText(data);

    if (!outputText) {
      // 디버깅을 위해 output 구조 일부를 같이 반환 (키는 포함 안 됨)
      return NextResponse.json(
        {
          ok: false,
          error: "OpenAI 응답 텍스트가 비어있습니다.",
          debug: {
            hasOutput: Array.isArray(data?.output),
            outputTypes: Array.isArray(data?.output) ? data.output.map((x: any) => x?.type) : [],
          },
        },
        { status: 500 }
      );
    }

    let parsed: any = null;
    try {
      parsed = JSON.parse(stripJsonFence(outputText));
    } catch {
      // JSON이 아니면 앱이 죽지 않게 fallback
      return NextResponse.json({
        ok: true,
        analysis: {
          flowerType: "알 수 없습니다",
          condition: "확실하지 않음" as Condition,
          count: "대략 알 수 없습니다",
          confidence: 0.3,
          rawText: outputText,
        },
        note: "모델이 JSON 형식을 지키지 않아 임시 값으로 대체했습니다(rawText에 원문).",
      });
    }

    const flowerType =
      typeof parsed?.flowerType === "string" ? parsed.flowerType : "알 수 없습니다";

    const conditionRaw =
      typeof parsed?.condition === "string" ? parsed.condition : "확실하지 않음";

    const condition: Condition =
      conditionRaw === "좋음" ||
      conditionRaw === "시듦" ||
      conditionRaw === "곰팡이 의심" ||
      conditionRaw === "확실하지 않음"
        ? conditionRaw
        : "확실하지 않음";

    const count =
      typeof parsed?.count === "string" ? parsed.count : "대략 알 수 없습니다";

    let confidenceNum = Number(parsed?.confidence);
    if (!Number.isFinite(confidenceNum)) confidenceNum = 0.3;
    confidenceNum = Math.max(0, Math.min(1, confidenceNum));

    return NextResponse.json({
      ok: true,
      analysis: {
        flowerType,
        condition,
        count,
        confidence: confidenceNum,
      },
    });
  } catch (err) {
    console.error("analyze api error:", err);
    return NextResponse.json(
      { ok: false, error: "분석 중 서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}