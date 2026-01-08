"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Condition = "좋음" | "시듦" | "곰팡이 의심" | "확실하지 않음";

export default function ConfirmPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const image = searchParams.get("image") || "";

  // ✅ URL에서 넘어온 값(기본값 포함)
  const initialFlowerType = searchParams.get("flowerType") || "알 수 없습니다";
  const initialCondition = (searchParams.get("condition") as Condition) || "확실하지 않음";
  const initialCount = searchParams.get("count") || "대략 알 수 없습니다";

  // ✅ 사용자가 수정할 값(상태로 관리)
  const [flowerType, setFlowerType] = useState(initialFlowerType);
  const [condition, setCondition] = useState<Condition>(initialCondition);
  const [count, setCount] = useState(initialCount);

  const hasImage = useMemo(() => Boolean(image), [image]);

  // URL이 바뀌는 경우(새로 분석해서 다시 confirm 진입 등) 상태 동기화
  useEffect(() => {
    setFlowerType(initialFlowerType);
    setCondition(initialCondition);
    setCount(initialCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFlowerType, initialCondition, initialCount]);

  function goBack() {
    router.push("/");
  }

  function goSell() {
    const params = new URLSearchParams({
      image,
      flowerType: flowerType.trim() || "알 수 없습니다",
      condition,
      count: count.trim() || "대략 알 수 없습니다",
    });

    router.push(`/sell?${params.toString()}`);
  }

  function chooseDonate() {
    const params = new URLSearchParams({
        image,
        flowerType: flowerType.trim() || "알 수 없습니다",
        condition,
        count: count.trim() || "대략 알 수 없습니다",
    });

    router.push(`/donate?${params.toString()}`);
    }


  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <button onClick={goBack} style={styles.backBtn}>
            ← 돌아가기
          </button>
          <h1 style={styles.title}>판매 / 기부 선택</h1>
          <p style={styles.subtitle}>
            AI 분석은 틀릴 수 있어요. 아래에서 사용자가 직접 수정할 수 있게 해두면 서비스가 안정적으로 돌아가요.
          </p>
        </header>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>업로드한 사진</h2>

          <div style={{ marginTop: 12 }}>
            {hasImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="선택한 꽃 사진" style={styles.previewImg} />
            ) : (
              <div style={styles.previewEmpty}>사진 정보가 없어요. 홈에서 다시 업로드해줘.</div>
            )}
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>분석 결과 확인 / 수정</h2>

          <div style={styles.formGrid}>
            <div style={styles.formItem}>
              <label style={styles.label}>꽃 종류</label>
              <input
                value={flowerType}
                onChange={(e) => setFlowerType(e.target.value)}
                placeholder="예: 장미, 튤립, 혼합..."
                style={styles.input}
              />
              <div style={styles.hint}>AI가 틀리면 여기서 고치면 돼요.</div>
            </div>

            <div style={styles.formItem}>
              <label style={styles.label}>상태</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as Condition)}
                style={styles.select}
              >
                <option value="좋음">좋음</option>
                <option value="시듦">시듦</option>
                <option value="곰팡이 의심">곰팡이 의심</option>
                <option value="확실하지 않음">확실하지 않음</option>
              </select>
              <div style={styles.hint}>상태는 가격 추천/기부 추천에 영향을 줘요.</div>
            </div>

            <div style={styles.formItem}>
              <label style={styles.label}>송이 수</label>
              <input
                value={count}
                onChange={(e) => setCount(e.target.value)}
                placeholder="예: 약 15송이"
                style={styles.input}
              />
              <div style={styles.hint}>정확하지 않아도 ‘대략’이면 충분해요.</div>
            </div>
          </div>

          <div style={styles.notice}>
            ✅ 지금처럼 “AI 결과를 사용자가 수정 가능”하게 하면, AI가 실수해도 앱이 멈추지 않고 사용자 경험이 좋아져요.
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>어떤 방식으로 처리할까요?</h2>
          <p style={styles.smallText}>
            판매는 가격 추천으로, 기부는 주변 기부처 추천(요양원/유치원 등)으로 이어질 예정이에요.
          </p>

          <div style={styles.btnRow}>
            <button onClick={goSell} style={styles.primaryBtn}>
              저렴하게 판매하기 →
            </button>
            <button onClick={chooseDonate} style={styles.secondaryBtn}>
              기부하기
            </button>
          </div>
        </section>

        <footer style={styles.footer}>
          다음 단계에서는 “기부하기”를 눌렀을 때 주변 기부처 리스트(더미 → 이후 실제 데이터)로 연결할 거야.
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
  container: {
    maxWidth: 880,
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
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
  },
  formGrid: {
    marginTop: 14,
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 12,
  },
  formItem: {
    padding: 12,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.18)",
  },
  label: { fontSize: 12, opacity: 0.85, display: "block", marginBottom: 8 },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(255,255,255,0.06)",
    color: "#eaf0ff",
    outline: "none",
  },
  select: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(255,255,255,0.06)",
    color: "#eaf0ff",
    outline: "none",
  },
  hint: { marginTop: 8, fontSize: 12, opacity: 0.75, lineHeight: 1.4 },
  notice: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    border: "1px solid rgba(47,107,255,0.35)",
    background: "rgba(47,107,255,0.12)",
    fontSize: 13,
    lineHeight: 1.5,
    opacity: 0.95,
  },
  smallText: { margin: "10px 0 0", fontSize: 13, opacity: 0.82, lineHeight: 1.5 },
  btnRow: { display: "flex", gap: 12, flexWrap: "wrap", marginTop: 14 },
  primaryBtn: {
    padding: "12px 16px",
    borderRadius: 12,
    border: "none",
    background: "#2f6bff",
    color: "white",
    fontWeight: 800,
    cursor: "pointer",
    fontSize: 14,
  },
  secondaryBtn: {
    padding: "12px 16px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.18)",
    background: "rgba(255,255,255,0.08)",
    color: "#eaf0ff",
    fontWeight: 800,
    cursor: "pointer",
    fontSize: 14,
  },
  footer: { opacity: 0.75, fontSize: 13, lineHeight: 1.5, padding: "4px 2px" },
};