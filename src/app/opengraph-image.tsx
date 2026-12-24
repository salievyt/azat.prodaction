import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const alt = site.ogImageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#080808", color: "#F5F5F5", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, letterSpacing: 4 }}>
          <div style={{ width: 16, height: 16, borderRadius: 999, background: "#E50914" }} />
          REC · {site.disciplines.join(" / ").toUpperCase()}
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 128, fontWeight: 800, lineHeight: 0.9, letterSpacing: -3 }}>
          <div style={{ display: "flex" }}>КАЖДЫЙ КАДР<span style={{ color: "#E50914" }}>.</span></div>
          <div style={{ display: "flex" }}>ИСТОРИЯ<span style={{ color: "#E50914" }}>.</span></div>
        </div>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800, letterSpacing: 1 }}>
          AZAT<span style={{ color: "#E50914" }}>.</span>PRODUCTIONS
        </div>
      </div>
    ),
    size,
  );
}
