"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Condition = "좋음" | "시듦" | "곰팡이 의심" | "확실하지 않음";

type Place = {
  id: string;
  name: string;
  type: "요양원" | "유치원" | "복지관" | "기타";
  distanceKm: number;
  note: string;
  acceptRule: string;
};

function formatKm(km: number) {
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1)}km`;
}

export default function DonatePage() {
  const router = useRouter();
  const sp = useSearchParams();

  const image = sp.get("image") || "";
  const flowerType = sp.get("flowerType") || "알 수 없습니다";
  const condition = (sp.get("condition") as Condition) || "확실하지 않음";
  const count = sp.get("count") || "대략 알 수 없습니다";

  // ✅ 더미 기부처 데이터
  const places: Place[] = useMemo(
    () => [
      {
        id: "p1",
        name: "햇살 요양원",
        type: "요양원",
        distanceKm: 1.2,
        note: "꽃 장식 선호 (거실/로비 배치 가능)",
        acceptRule: "상태 ‘좋음’ 권장, 곰팡이 의심 불가",
      },
      {
        id: "p2",
        name: "무지개 유치원",
        type: "유치원",
        distanceKm: 2.8,
        note: "행사/교실 데코에 사용",
        acceptRule: "시듦은 OK(부분 정리 필요), 곰팡이 의심 불가",
      },
      {
        id: "p3",
        name: "동네 종합복지관",
        type: "복지관",
        distanceKm: 0.6,
        note: "주민 프로그램 공간에 배치",
        acceptRule: "상태 무관(확인 후 수령), 곰팡이 의심은 현장 판단",
      },
      {
        id: "p4",
        name: "플라워 리유즈 센터(가칭)",
        type: "기타",
        distanceKm: 4.5,
        note: "꽃 재포장/리폼 후 재기부 연계",
        acceptRule: "대부분 수령 가능(상태 나쁠수록 처리 시간 증가)",
      },
    ],
    []
  );

  const [selectedId, setSelectedId] = useState<string>(places[0]?.id ?? "");
  const selected = places.find((p) => p.id === selectedId);

  function goBack() {
    router.back();
  }

  // ✅ 핵심: 선택한 기부처를 들고 /delivery로 이동
  function proceed() {
    if (!selected) {
      alert("기부처를 선택해줘!");
      return;
    }

    const params = new URLSearchParams({
      image,
      flowerType,
      condition,
      count,
      placeId: selected.id,
      placeName: selected.name,
      placeType: selected.type,
      distanceKm: String(selected.distanceKm),
    });

    router.push(`/delivery?${params.toString()}`);
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <button onClick={goBack} style={styles.backBtn}>
            ← 돌아가기
          </button>
          <h1 style={styles.title}>기부처 추천</h1>
          <p style={styles.subtitle}>
            지금은 더미 데이터로 “주변 기부처 추천 흐름”을 완성하는 단계야. 다음 단계에서 실제 위치/지도 연결 가능!
          </p>
        </header>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>업로드한 사진</h2>
          <div style={{ marginTop: 12 }}>
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="업로드한 꽃 사진" style={styles.previewImg} />
            ) : (
              <div style={styles.previewEmpty}>
                사진 정보가 없어요. 이전 단계로 돌아가 다시 진행해줘.
              </div>
            )}
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>기부 정보(확인)</h2>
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
          <h2 style={styles.sectionTitle}>추천 기부처(더미)</h2>

          <div style={styles.placeList}>
            {places.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                style={{
                  ...styles.placeItem,
                  ...(selectedId === p.id ? styles.placeItemSelected : {}),
                }}
              >
                <div style={styles.placeTop}>
                  <div style={styles.placeName}>
                    {p.name} <span style={styles.badge}>{p.type}</span>
                  </div>
                  <div style={styles.placeDist}>{formatKm(p.distanceKm)}</div>
                </div>
                <div style={styles.placeNote}>{p.note}</div>
                <div style={styles.placeRule}>수령 조건: {p.acceptRule}</div>
              </button>
            ))}
          </div>

          {selected && (
            <div style={styles.selectedBox}>
              <div style={styles.selectedTitle}>선택한 곳</div>
              <div style={styles.selectedText}>
                {selected.name} ({selected.type}) · {formatKm(selected.distanceKm)}
              </div>
            </div>
          )}

          <div style={styles.btnRow}>
            <button onClick={proceed} style={styles.primaryBtn}>
              다음: 전달 방식 선택 →
            </button>
          </div>
        </section>

        <footer style={styles.footer}>
          다음 단계에서 “직접 가져다줄지 / 배달 기사 배차” 화면으로 이어갈 거야.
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
  grid: { marginTop: 14, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 },
  kv: {
    padding: 12,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.18)",
  },
  k: { fontSize: 12, opacity: 0.8 },
  v: { marginTop: 6, fontSize: 14, fontWeight: 800 },
  placeList: { marginTop: 14, display: "flex", flexDirection: "column", gap: 10 },
  placeItem: {
    textAlign: "left",
    padding: 14,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.18)",
    cursor: "pointer",
  },
  placeItemSelected: {
    border: "1px solid rgba(47,107,255,0.55)",
    background: "rgba(47,107,255,0.12)",
  },
  placeTop: { display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" },
  placeName: { fontWeight: 900, fontSize: 14 },
  badge: {
    marginLeft: 8,
    fontSize: 12,
    padding: "2px 8px",
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(255,255,255,0.06)",
    opacity: 0.95,
  },
  placeDist: { fontSize: 13, opacity: 0.9, fontWeight: 800 },
  placeNote: { marginTop: 8, fontSize: 13, opacity: 0.88, lineHeight: 1.4 },
  placeRule: { marginTop: 6, fontSize: 12, opacity: 0.75, lineHeight: 1.4 },
  selectedBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.18)",
  },
  selectedTitle: { fontSize: 12, opacity: 0.8, fontWeight: 800 },
  selectedText: { marginTop: 6, fontSize: 14, fontWeight: 900 },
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