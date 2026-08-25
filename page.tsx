"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Icon } from "@/components/Icon";

const LANGUAGE_LABEL: Record<string, string> = { en: "English", pidgin: "Pidgin", yoruba: "Yorùbá", igbo: "Igbo", hausa: "Hausa" };
const SEASON_LABEL: Record<string, string> = {
  none: "No seasonal tie-in", sallah: "🌙 Sallah", december: "🎄 Detty December", valentine: "❤️ Valentine's",
  easter: "🐣 Easter", backtoschool: "🎒 Back-to-School", owambe: "💃 Owambe", blackfriday: "🛍️ Black Friday",
};

type Variant = { variantLabel: string; headline: string; body: string; cta: string; platform: string; language: string };

export default function AiToolsPage() {
  const [productName, setProductName] = useState("");
  const [platform, setPlatform] = useState("meta");
  const [language, setLanguage] = useState("en");
  const [season, setSeason] = useState("none");
  const [generating, setGenerating] = useState(false);
  const [results, setResults] = useState<Variant[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/generate-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, platform, language, season }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Generation failed");
        return;
      }
      setResults(data.variants);
    } finally {
      setGenerating(false);
    }
  }

  function copyText(v: Variant) {
    navigator.clipboard?.writeText(`${v.headline}\n\n${v.body}\n\n${v.cta}`);
  }

  return (
    <AppShell title="AI Creative Tools" subtitle="Generate localized ad copy for any platform & language">
      <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="card" style={{ padding: 18, maxWidth: 560 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span style={{ color: "var(--cyan-400)" }}><Icon name="sparkles" size={16} /></span>
            <h3 style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: "#fff" }}>Generate Ad Copy</h3>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Product / Service Name</label>
              <input type="text" value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g., Wireless Earbuds, Hair Cream..." />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Platform</label>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                <option value="meta">Meta (Facebook/Instagram)</option>
                <option value="google">Google Ads</option>
                <option value="tiktok">TikTok</option>
                <option value="twitter">X (Twitter)</option>
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 8 }}>Language</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {Object.keys(LANGUAGE_LABEL).map((l) => (
                  <button key={l} type="button" className={`filter-chip ${language === l ? "active" : ""}`} onClick={() => setLanguage(l)}>{LANGUAGE_LABEL[l]}</button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 8 }}>Seasonal Moment (optional)</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {Object.keys(SEASON_LABEL).map((s) => (
                  <button key={s} type="button" className={`filter-chip ${season === s ? "active" : ""}`} onClick={() => setSeason(s)}>{SEASON_LABEL[s]}</button>
                ))}
              </div>
            </div>
            {error && <p style={{ margin: 0, fontSize: 12, color: "var(--red)" }}>{error}</p>}
            <button className="glow-btn" style={{ padding: 12, borderRadius: 11, fontSize: 13.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }} disabled={!productName || generating} onClick={generate}>
              {generating ? <><span className="spin" style={{ display: "inline-flex" }}><Icon name="refresh" size={14} /></span>Generating 3 variations...</> : <><Icon name="sparkles" size={14} />Generate 3 Ad Variations</>}
            </button>
          </div>
        </div>

        {results && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 560 }}>
            {results.map((r, idx) => (
              <div key={idx} className="card fade-in" style={{ padding: 18 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <span className="pill" style={{ background: "rgba(167,139,250,0.15)", color: "#a78bfa", fontWeight: 700 }}>{r.variantLabel}</span>
                  <span className="pill" style={{ background: "rgba(255,255,255,0.06)", color: "var(--ink-300)" }}>{LANGUAGE_LABEL[r.language]}</span>
                </div>
                <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 13, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                  <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: "#fff", lineHeight: 1.4 }}>{r.headline}</p>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--ink-300)", lineHeight: 1.6 }}>{r.body}</p>
                  <span className="pill" style={{ background: "rgba(57,197,244,0.15)", color: "var(--cyan-300)", width: "fit-content" }}>{r.cta}</span>
                </div>
                <button className="ghost-btn" style={{ width: "100%", marginTop: 14, padding: 10, borderRadius: 10, fontSize: 12.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }} onClick={() => copyText(r)}>
                  <Icon name="copy" size={13} />Copy Text
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
