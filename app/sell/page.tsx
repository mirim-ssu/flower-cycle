"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Condition = "좋음" | "시듦" | "곰팡이 의심" | "확실하지 않음";

type AiRec = {
  price: number;
  title: string;
  description: string;
  confidence: number;
  note: string;
};

export default function SellPage() {
  const router = useRouter();
  const sp = useSearchParams();

  const image = sp.get("image") || "";
  const flowerType = sp.get("flowerType") || "알 수 없습니다";
  const condition = (sp.get("condition") as Condition) || "확실하지 않음";
  const count = sp.get("count") || "대략 알 수 없습니다";

  const [loading, setLoading] = useState(false);
  const [aiRec, setAiRec] = useState<AiRec | null>(null);
  const [error, setError] = useState<string>("");

  const hasImage = useMemo(() => Boolean(image), [image]);

  function goBack() {
    router.back();
  }

  async function recommendWithAI() {
    setLoading(true);
    setError("");
    setAiRec(null);

    try {
      const resp = await fetch("/api/price/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flowerType, condition, count }),
      });

      const data = await resp.json().catch(() => null);

      if (!resp.ok || !data?.ok) {
        const msg = data?.error || `요청 실패 (HTTP ${resp.status})`;
        setError(msg);
        return;
      }

      setAiRec(data.recommendation as AiRec);
    } catch {
      setError("네트워크/서버 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <button onClick={goBack} style={styles.backBtn}>
            ← 돌아가기
          </button>
          <h1 style={styles.title}>판매 등록</h1>
          <p style={styles.subtitle}>
            AI가 가격과 판매글 문구를 제안해줘요. 단, 시세 데이터가 없으니 결과는{" "}
            <b>참고용(확실하지 않음/추측 포함)</b>이에요.
          </p>
        </header>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>판매 대상</h2>
          <div style={{ marginTop: 12 }}>
            {hasImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="판매할 꽃 사진" style={styles.previewImg} />
            ) : (
              <div style={styles.previewEmpty}>사진 정보가 없어요. 이전 단계로 돌아가 다시 진행해줘.</div>
            )}
          </div>

          <div style={styles.grid}>
            <div style={styles.kv}>
              <div style={styles.k}>꽃 종류</div>
              <div style={styles.v}>{flowerType}</div>
            </div>
            <div style={styles.kv}>
              <div style={styles.k}>상태</div>
              <div style={styles.v}>{condition}</div>
            </div>
            <div style={styles.kv}>
              <div style={styles.k}>송이 수</div>
              <div style={styles.v}>{count}</div>
            </div>
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>AI 가격/문구 추천</h2>

          <div style={styles.btnRow}>
            <button onClick={recommendWithAI} style={styles.primaryBtn} disabled={loading}>
              {loading ? "AI 추천 받는 중..." : "AI로 가격/문구 추천받기"}
            </button>
          </div>

          {error ? <div style={styles.errorBox}>오류: {error}</div> : null}

          {aiRec ? (
            <div style={styles.recBox}>
              <div style={styles.recTop}>
                <div style={styles.recPrice}>{aiRec.price.toLocaleString()}원</div>
                <div style={styles.recConf}>신뢰도(추정): {(aiRec.confidence * 100).toFixed(0)}%</div>
              </div>

              <div style={styles.recField}>
                <div style={styles.recLabel}>제목</div>
                <div style={styles.recText}>{aiRec.title}</div>
              </div>

              <div style={styles.recField}>
                <div style={styles.recLabel}>본문</div>
                <div style={{...styles.recText, whiteSpace: "pre-wrap" }}>
                  {aiRec.description}
                </div>
              </div>

              <div style={styles.noteBox}>{aiRec.note}</div>
            </div>
          ) : (
            <div style={styles.hint}>
              버튼을 누르면 추천이 생성돼요. (실제 시세 기반이 아니라 앱 정책 기반 제안)
            </div>
          )}
        </section>

        <footer style={styles.footer}>
          다음 단계에서 “실제 시세/지역/꽃 종류별 평균가” 데이터를 붙이면 추천 정확도를 크게 올릴 수 있어요.
        </footer>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: "32px 16px",
    background: "#0b0f17",
    color: "#eaf0ff",
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"',
  },
  container: { maxWidth: 880, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 },
  header: { display: "flex", flexDirection: "column", gap: 10 },
  backBtn: {
    width: "fit-content",
    background: "transparent",
    color: "#eaf0ff",
    border: "1px solid rgba(255,255,255,0.18)",
    borderRadius: 10,
    padding: "8px 12px",
    cursor: "pointer",
    opacity: 0.9,
  },
  title: { margin: 0, fontSize: 24, letterSpacing: -0.3 },
  subtitle: { margin: 0, lineHeight: 1.5, opacity: 0.85, fontSize: 14 },
  card: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: 18,
    padding: 18,
    boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
  },
  sectionTitle: { margin: 0, fontSize: 16 },
  previewImg: {
    width: "100%",
    maxHeight: 420,
    objectFit: "cover",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.12)",
    marginBottom: 12,
  },
  previewEmpty: {
    height: 220,
    borderRadius: 14,
    border: "1px dashed rgba(255,255,255,0.18)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.85,
    padding: 12,
    textAlign: "center",
    marginBottom: 12,
  },
  grid: { marginTop: 6, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 },
  kv: {
    padding: 12,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.18)",
  },
  k: { fontSize: 12, opacity: 0.8 },
  v: { marginTop: 6, fontSize: 14, fontWeight: 800 },
  btnRow: { marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" },
  primaryBtn: {
    padding: "12px 16px",
    borderRadius: 12,
    border: "none",
    background: "#2f6bff",
    color: "white",
    fontWeight: 900,
    cursor: "pointer",
    fontSize: 14,
  },
  hint: { marginTop: 12, fontSize: 13, opacity: 0.78, lineHeight: 1.5 },
  errorBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    border: "1px solid rgba(255,80,80,0.35)",
    background: "rgba(255,80,80,0.10)",
    fontSize: 13,
    lineHeight: 1.5,
  },
  recBox: {
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    border: "1px solid rgba(47,107,255,0.35)",
    background: "rgba(47,107,255,0.12)",
  },
  recTop: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 },
  recPrice: { fontSize: 20, fontWeight: 1000 },
  recConf: { fontSize: 12, opacity: 0.8, fontWeight: 800 },
  recField: { marginTop: 12 },
  recLabel: { fontSize: 12, opacity: 0.85, fontWeight: 900 },
  recText: { marginTop: 6, fontSize: 14, lineHeight: 1.5 },
  noteBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.12)",
    background: "rgba(0,0,0,0.18)",
    fontSize: 12,
    opacity: 0.85,
    lineHeight: 1.5,
  },
  footer: { opacity: 0.75, fontSize: 13, lineHeight: 1.5, padding: "4px 2px" },
};