"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Condition = "좋음" | "시듦" | "곰팡이 의심" | "확실하지 않음";

type AnalysisResult = {
  flowerType: string;
  condition: Condition;
  count: string;
  confidence?: number; // 0~1
  rawText?: string; // 디버깅용(선택)
};

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("file read failed"));
    reader.readAsDataURL(file);
  });
}

export default function HomePage() {
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setAnalysis(null);

    if (!f) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(f);
    setPreviewUrl(url);
  }

  async function analyzeImage() {
    if (!file) {
      alert("먼저 사진을 선택해줘!");
      return;
    }

    setLoading(true);

    try {
      // ✅ 핵심: 실제 이미지 데이터를 서버로 보내기 (base64 data URL)
      const imageDataUrl = await fileToDataUrl(file);

      const res = await fetch("/api/flower/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl,
        }),
      });

      const data = await res.json();

      if (!data.ok) {
        const msg = data.error ?? "analysis failed";
        throw new Error(msg);
      }

      setAnalysis(data.analysis);
    } catch (e: any) {
      alert(`분석에 실패했어요: ${e?.message ?? "알 수 없는 오류"}`);
    } finally {
      setLoading(false);
    }
  }

  function goNext() {
    if (!analysis || !previewUrl) {
      alert("분석을 먼저 완료해줘!");
      return;
    }

    const params = new URLSearchParams({
      image: previewUrl,
      flowerType: analysis.flowerType,
      condition: analysis.condition,
      count: analysis.count,
    });

    router.push(`/confirm?${params.toString()}`);
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header>
          <h1 style={styles.title}>꽃 순환 플랫폼</h1>
          <p style={styles.subtitle}>
            꽃다발 사진을 업로드하면 분석 후 판매 또는 기부로 연결합니다.
          </p>
        </header>

        <section style={styles.card}>
          <h2>1) 사진 업로드</h2>

          <label style={styles.uploadLabel}>
            <input
              type="file"
              accept="image/*"
              onChange={onPickFile}
              style={{ display: "none" }}
            />
            <span style={styles.primaryBtn}>사진 선택하기</span>
          </label>

          <div style={{ marginTop: 16 }}>
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="미리보기" style={styles.previewImg} />
            ) : (
              <div style={styles.previewEmpty}>
                사진을 선택하면 여기에 미리보기가 표시됩니다.
              </div>
            )}
          </div>

          <div style={styles.btnRow}>
            <button
              onClick={analyzeImage}
              style={styles.secondaryBtn}
              disabled={loading}
            >
              {loading ? "AI 분석 중..." : "AI 분석하기"}
            </button>
          </div>
        </section>

        <section style={styles.card}>
          <h2>2) 분석 결과</h2>

          {analysis ? (
            <ul>
              <li>꽃 종류: {analysis.flowerType}</li>
              <li>상태: {analysis.condition}</li>
              <li>송이 수: {analysis.count}</li>
              {analysis.confidence !== undefined && (
                <li>신뢰도: {(analysis.confidence * 100).toFixed(0)}%</li>
              )}
            </ul>
          ) : (
            <p style={styles.smallText}>
              아직 분석하지 않았어요. “AI 분석하기” 버튼을 눌러주세요.
            </p>
          )}

          <div style={styles.btnRow}>
            <button onClick={goNext} style={styles.primaryBtn}>
              다음: 판매 / 기부 선택 →
            </button>
          </div>

          <p style={styles.smallText}>
            (참고) AI는 틀릴 수 있어. 다음 단계에서 사용자가 수정 가능하게 만들 거야.
          </p>
        </section>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#0b0f17",
    color: "#eaf0ff",
    padding: 24,
  },
  container: {
    maxWidth: 800,
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  title: { margin: 0, fontSize: 28 },
  subtitle: { marginTop: 8, opacity: 0.8 },
  card: {
    background: "rgba(255,255,255,0.06)",
    padding: 20,
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.1)",
  },
  uploadLabel: { cursor: "pointer" },
  primaryBtn: {
    background: "#2f6bff",
    padding: "10px 16px",
    borderRadius: 10,
    fontWeight: 700,
    display: "inline-block",
  },
  secondaryBtn: {
    background: "rgba(255,255,255,0.1)",
    padding: "10px 16px",
    borderRadius: 10,
    cursor: "pointer",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#eaf0ff",
  },
  previewImg: {
    width: "100%",
    maxHeight: 360,
    objectFit: "cover",
    borderRadius: 10,
  },
  previewEmpty: {
    height: 200,
    border: "1px dashed rgba(255,255,255,0.3)",
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.7,
    padding: 12,
    textAlign: "center",
  },
  btnRow: {
    marginTop: 12,
    display: "flex",
    gap: 10,
  },
  smallText: {
    fontSize: 13,
    opacity: 0.8,
    marginTop: 10,
  },
};