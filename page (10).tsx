"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { AppShell } from "@/components/AppShell";
import { Icon } from "@/components/Icon";
import { formatNaira } from "@/lib/format";

const TABS = [["profile", "Profile"], ["billing", "Billing"]] as const;

const PLANS = [
  { id: "starter", name: "Starter", priceNaira: 9900, features: ["1 active campaign", "AI ad copy (1 language)", "Basic geo-targeting", "Weekly WhatsApp report"] },
  { id: "growth", name: "Growth", priceNaira: 19900, popular: true, features: ["5 active campaigns", "AI copy in all 4 Nigerian languages", "Multi-platform: Meta + Google", "24/7 auto-optimization"] },
  { id: "scale", name: "Scale", priceNaira: 49900, features: ["Unlimited campaigns", "Full AI creative suite, all languages", "All 4 platforms", "Dedicated account manager"] },
];

export default function SettingsPage() {
  const { data: session } = useSession();
  const [tab, setTab] = useState<"profile" | "billing">("profile");
  const [payingPlan, setPayingPlan] = useState<string | null>(null);

  async function subscribeToPlan(planId: string) {
    setPayingPlan(planId);
    try {
      const res = await fetch("/api/billing/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl; // hands off to Paystack's real checkout
      }
    } finally {
      setPayingPlan(null);
    }
  }

  return (
    <AppShell title="Settings" subtitle="Manage your account, platforms, and preferences">
      <div className="fade-in">
        <div className="tab-row" style={{ marginBottom: 18 }}>
          {TABS.map(([key, label]) => (
            <button key={key} className={`tab-btn ${tab === key ? "active" : ""}`} onClick={() => setTab(key as any)}>{label}</button>
          ))}
        </div>

        {tab === "profile" && (
          <div className="card" style={{ padding: 20, maxWidth: 480 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
              <div style={{ width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg,var(--cyan-500),var(--navy-600))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, color: "#fff" }}>
                {(session?.user?.name || "U").charAt(0)}
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#fff" }}>{session?.user?.name || "Loading..."}</p>
                <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--ink-600)" }}>{session?.user?.email}</p>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: "var(--ink-500)" }}>Profile editing (name, business name, phone) connects to a future PATCH /api/user endpoint.</p>
          </div>
        )}

        {tab === "billing" && (
          <>
            <div className="card" style={{ padding: 18, maxWidth: 820, marginBottom: 16, background: "linear-gradient(135deg,rgba(57,197,244,0.06),transparent)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Icon name="alertTriangle" size={15} />
                <h3 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#fff" }}>Your Dozzaa subscription is not your ad budget</h3>
              </div>
              <p style={{ margin: 0, fontSize: 12, color: "var(--ink-400)", lineHeight: 1.7 }}>
                The plan fee below pays for Dozzaa&apos;s AI campaign creation, management, and optimization. Your actual ad spend is funded separately, directly in your own Meta, Google, TikTok, and X ad accounts.
              </p>
            </div>
            <div className="grid-3" style={{ maxWidth: 820 }}>
              {PLANS.map((p) => (
                <div key={p.id} className="card" style={{ padding: 18, display: "flex", flexDirection: "column", position: "relative" }}>
                  {p.popular && <span className="pill" style={{ position: "absolute", top: -10, left: 14, background: "var(--cyan-400)", color: "#001018", fontWeight: 700 }}>Most Popular</span>}
                  <h3 style={{ margin: "6px 0 2px", fontSize: 14, fontWeight: 700, color: "#fff" }}>{p.name}</h3>
                  <p style={{ margin: "0 0 14px", fontSize: 20, fontWeight: 800, color: "var(--cyan-300)" }}>{formatNaira(p.priceNaira)}<span style={{ fontSize: 11, color: "var(--ink-600)", fontWeight: 500 }}> /mo</span></p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16, flex: 1 }}>
                    {p.features.map((f) => (
                      <div key={f} style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: 11.5, color: "var(--ink-300)", lineHeight: 1.4 }}>
                        <span style={{ color: "var(--emerald)", flexShrink: 0, marginTop: 1 }}><Icon name="check" size={12} /></span>{f}
                      </div>
                    ))}
                  </div>
                  <button className="glow-btn" style={{ padding: 10, borderRadius: 10, fontSize: 12 }} disabled={payingPlan === p.id} onClick={() => subscribeToPlan(p.id)}>
                    {payingPlan === p.id ? "Redirecting to Paystack..." : `Subscribe — ${p.name}`}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
