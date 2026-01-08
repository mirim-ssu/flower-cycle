"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Condition = "좋음" | "시듦" | "곰팡이 의심" | "확실하지 않음";
type DeliveryMethod = "직접 전달" | "배달 기사 배차";

function formatKm(km: number) {
  if (!Number.isFinite(km)) return "";
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1)}km`;
}

function estimateFee(distanceKm: number) {
  // ✅ 더미 요금 계산(다음 단계에서 실제 배달 API/요금표로 교체)
  if (!Number.isFinite(distanceKm)) return 0;
  const base = 3500;
  const extra = Math.max(0, distanceKm - 1) * 800;
  return Math.round(base + extra);
}

export default function DeliveryPage() {
  const router = useRouter();
  const sp = useSearchParams();

  const image = sp.get("image") || "";
  const flowerType = sp.get("flowerType") || "알 수 없습니다";
  const condition = (sp.get("condition") as Condition) || "확실하지 않음";
  const count = sp.get("count") || "대략 알 수 없습니다";

  const placeId = sp.get("placeId") || "";
  const placeName = sp.get("placeName") || "선택한 기부처";
  const placeType = sp.get("placeType") || "";
  const distanceKm = Number(sp.get("distanceKm") || "0");

  const [method, setMethod] = useState<DeliveryMethod>("직접 전달");

  const fee = useMemo(() => estimateFee(distanceKm), [distanceKm]);

  function goBack() {
    router.back();
  }

  function goSuccess() {
    const params = new URLSearchParams({
      image,
      flowerType,
      condition,
      count,
      placeId,
      placeName,
      placeType,
      distanceKm: String(distanceKm),
      method,
      fee: String(method === "배달 기사 배차" ? fee : 0),
    });

    router.push(`/donate/success?${params.toString()}`);
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <button onClick={goBack} style={styles.backBtn}>
            ← 돌아가기
          </button>
          <h1 style={styles.title}>전달 방식 선택</h1>
          <p style={styles.subtitle}>
            기부처까지 직접 가져다줄지, 배달 기사를 부를지 선택해요. (지금은 더미 요금/흐름)
          </p>
        </header>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>선택한 기부처</h2>
          <div style={styles.placeBox}>
            <div style={styles.placeName}>
              {placeName} {placeType ? <span style={styles.badge}>{placeType}</span> : null}
            </div>
            <div style={styles.placeMeta}>거리: {formatKm(distanceKm)}</div>
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>기부 정보</h2>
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
          <h2 style={styles.sectionTitle}>전달 방식</h2>

          <div style={styles.methodGrid}>
            <button
              onClick={() => setMethod("직접 전달")}
              style={{
                ...styles.methodCard,
                ...(method === "직접 전달" ? styles.methodSelected : {}),
              }}
            >
              <div style={styles.methodTitle}>직접 전달</div>
              <div style={styles.methodDesc}>
                내가 직접 가져다 줘요. 비용은 0원(대신 시간/이동 필요).
              </div>
            </button>

            <button
              onClick={() => setMethod("배달 기사 배차")}
              style={{
                ...styles.methodCard,
                ...(method === "배달 기사 배차" ? styles.methodSelected : {}),
              }}
            >
              <div style={styles.methodTitle}>배달 기사 배차</div>
              <div style={styles.methodDesc}>
                기사님이 전달해요. (임시) 예상 비용:{" "}
                <b>{method === "배달 기사 배차" ? `${fee.toLocaleString()}원` : "선택 시 표시"}</b>
              </div>
              <div style={styles.hint}>
                다음 단계에서 실제 배달 제휴/요금/배차 상태를 붙일 수 있어요.
              </div>
            </button>
          </div>

          <div style={styles.btnRow}>
            <button onClick={goSuccess} style={styles.primaryBtn}>
              기부 완료하기 →
            </button>
          </div>
        </section>

        <footer style={styles.footer}>
          다음 단계에서 “배차 상태(매칭 중/배정 완료)” 같은 트래킹 화면을 추가할 수 있어요.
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
  placeBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.18)",
  },
  placeName: { fontSize: 15, fontWeight: 900 },
  badge: {
    marginLeft: 8,
    fontSize: 12,
    padding: "2px 8px",
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(255,255,255,0.06)",
    opacity: 0.95,
  },
  placeMeta: { marginTop: 6, fontSize: 13, opacity: 0.85 },
  grid: { marginTop: 14, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 },
  kv: {
    padding: 12,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.18)",
  },
  k: { fontSize: 12, opacity: 0.8 },
  v: { marginTop: 6, fontSize: 14, fontWeight: 800 },
  methodGrid: { marginTop: 14, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 },
  methodCard: {
    textAlign: "left",
    padding: 14,
    borderRadius: 16,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.18)",
    cursor: "pointer",
  },
  methodSelected: {
    border: "1px solid rgba(47,107,255,0.55)",
    background: "rgba(47,107,255,0.12)",
  },
  methodTitle: { fontSize: 15, fontWeight: 900 },
  methodDesc: { marginTop: 8, fontSize: 13, opacity: 0.88, lineHeight: 1.45 },
  hint: { marginTop: 8, fontSize: 12, opacity: 0.75, lineHeight: 1.4 },
  btnRow: { marginTop: 14, display: "flex", justifyContent: "flex-end" },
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
  footer: { opacity: 0.75, fontSize: 13, lineHeight: 1.5, padding: "4px 2px" },
};