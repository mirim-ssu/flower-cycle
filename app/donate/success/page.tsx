"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Condition = "좋음" | "시듦" | "곰팡이 의심" | "확실하지 않음";

const POINTS_KEY = "flower_cycle_points_v1";

function safeNumber(v: string | null, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export default function DonateSuccessPage() {
  const router = useRouter();
  const sp = useSearchParams();

  const image = sp.get("image") || "";
  const flowerType = sp.get("flowerType") || "알 수 없습니다";
  const condition = (sp.get("condition") as Condition) || "확실하지 않음";
  const count = sp.get("count") || "대략 알 수 없습니다";

  const placeName = sp.get("placeName") || "선택한 기부처";
  const placeType = sp.get("placeType") || "";
  const method = sp.get("method") || "직접 전달";
  const fee = safeNumber(sp.get("fee"), 0);

  // ✅ 포인트 정책(지금은 단순)
  const earned = 10;

  const [points, setPoints] = useState<number>(0);
  const [didApply, setDidApply] = useState(false);

  useEffect(() => {
    // 브라우저에 저장된 포인트 읽기
    const current = safeNumber(localStorage.getItem(POINTS_KEY), 0);

    // 중복 적립 방지(새로고침/뒤로가기 등): 한번만 적용
    if (!didApply) {
      const next = current + earned;
      localStorage.setItem(POINTS_KEY, String(next));
      setPoints(next);
      setDidApply(true);
    } else {
      setPoints(current);
    }
  }, [didApply]);

  const summary = useMemo(() => {
    const feeText = method === "배달 기사 배차" ? `${fee.toLocaleString()}원` : "0원";
    return {
      place: `${placeName}${placeType ? ` (${placeType})` : ""}`,
      method,
      feeText,
    };
  }, [fee, method, placeName, placeType]);

  function goHome() {
    router.push("/");
  }

  function resetPoints() {
    // 테스트용: 포인트 초기화
    localStorage.setItem(POINTS_KEY, "0");
    setPoints(0);
    alert("포인트를 0으로 초기화했어요(테스트용).");
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>기부 완료 ✅</h1>
          <p style={styles.subtitle}>
            기부가 정상적으로 접수되었어요. (지금은 더미 완료 처리 / 다음 단계에서 실제 접수·확정 프로세스 연결)
          </p>
        </header>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>포인트 적립</h2>
          <div style={styles.pointBox}>
            <div style={styles.pointTop}>
              <div style={styles.pointLabel}>적립</div>
              <div style={styles.pointEarned}>+{earned}P</div>
            </div>
            <div style={styles.pointTotal}>
              현재 포인트: <b>{points.toLocaleString()}P</b>
            </div>
            <div style={styles.hint}>
              포인트는 브라우저에 저장돼요(테스트용). 나중에 로그인/DB 붙이면 계정 기반으로 관리할 수 있어요.
            </div>
          </div>

          <div style={styles.btnRow}>
            <button onClick={goHome} style={styles.primaryBtn}>
              홈으로 돌아가기 →
            </button>
            <button onClick={resetPoints} style={styles.secondaryBtn}>
              (테스트) 포인트 초기화
            </button>
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>기부 요약</h2>

          <div style={styles.grid}>
            <div style={styles.kv}>
              <div style={styles.k}>기부처</div>
              <div style={styles.v}>{summary.place}</div>
            </div>
            <div style={styles.kv}>
              <div style={styles.k}>전달 방식</div>
              <div style={styles.v}>{summary.method}</div>
            </div>
            <div style={styles.kv}>
              <div style={styles.k}>비용</div>
              <div style={styles.v}>{summary.feeText}</div>
            </div>
          </div>

          <div style={styles.grid2}>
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

          <div style={{ marginTop: 12 }}>
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="기부한 꽃 사진" style={styles.previewImg} />
            ) : null}
          </div>
        </section>

        <footer style={styles.footer}>
          다음 단계에서는 “기부처가 실제로 수령 확정했는지(확정/반려)” 상태를 붙이고,
          확정 시에만 포인트가 들어가도록 만들 수 있어요.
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
  header: { display: "flex", flexDirection: "column", gap: 8 },
  title: { margin: 0, fontSize: 28, letterSpacing: -0.3 },
  subtitle: { margin: 0, lineHeight: 1.5, opacity: 0.85, fontSize: 14 },
  card: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: 18,
    padding: 18,
    boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
  },
  sectionTitle: { margin: 0, fontSize: 16 },
  pointBox: {
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    border: "1px solid rgba(47,107,255,0.35)",
    background: "rgba(47,107,255,0.12)",
  },
  pointTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  pointLabel: { fontSize: 13, opacity: 0.9, fontWeight: 900 },
  pointEarned: { fontSize: 18, fontWeight: 1000 },
  pointTotal: { marginTop: 10, fontSize: 14, opacity: 0.95 },
  hint: { marginTop: 8, fontSize: 12, opacity: 0.75, lineHeight: 1.45 },
  btnRow: { marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" },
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
  secondaryBtn: {
    padding: "12px 16px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.18)",
    background: "rgba(255,255,255,0.08)",
    color: "#eaf0ff",
    fontWeight: 900,
    cursor: "pointer",
    fontSize: 14,
  },
  grid: { marginTop: 14, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 },
  grid2: { marginTop: 12, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 },
  kv: {
    padding: 12,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.18)",
  },
  k: { fontSize: 12, opacity: 0.8 },
  v: { marginTop: 6, fontSize: 14, fontWeight: 800 },
  previewImg: {
    width: "100%",
    maxHeight: 420,
    objectFit: "cover",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.12)",
  },
  footer: { opacity: 0.75, fontSize: 13, lineHeight: 1.5, padding: "4px 2px" },
};