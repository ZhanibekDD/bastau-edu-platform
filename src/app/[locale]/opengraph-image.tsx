import { ImageResponse } from "next/og";

export const alt = "OQY BALAM — учёба без пробелов";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 82px",
        color: "#17352f",
        background: "#f7f2e8"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 34, fontWeight: 800 }}>
        <div style={{ width: 72, height: 72, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 18, background: "#d7ee63", fontSize: 42 }}>O</div>
        OQY BALAM
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ maxWidth: 970, fontSize: 70, lineHeight: 1.04, fontWeight: 850 }}>Учёба без пробелов • Оқудағы олқылықсыз</div>
        <div style={{ fontSize: 32, color: "#48645d" }}>Помощь детям 1–4 классов • Алматы</div>
      </div>
      <div style={{ width: 280, height: 12, borderRadius: 99, background: "#55c5d8" }} />
    </div>,
    size
  );
}
