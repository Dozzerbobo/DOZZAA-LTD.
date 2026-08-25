"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { StatCard } from "@/components/StatCard";
import { formatNaira, formatNumber } from "@/lib/format";

type Campaign = {
  id: string;
  name: string;
  platform: string;
  status: string;
  budgetNaira: number;
  spentNaira: number;
  impressions: number;
  clicks: number;
  conversions: number;
  roas: number;
};

const PLATFORM_BADGE: Record<string, string> = { meta: "badge-meta", google: "badge-google", tiktok: "badge-tiktok", twitter: "badge-twitter" };

export default function DashboardPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/campaigns")
      .then((r) => r.json())
      .then((data) => setCampaigns(data.campaigns || []))
      .finally(() => setLoading(false));
  }, []);

  const live = campaigns.filter((c) => c.status === "live");
  const totalSpend = campaigns.reduce((s, c) => s + c.spentNaira, 0);
  const totalConversions = campaigns.reduce((s, c) => s + c.conversions, 0);
  const avgRoas = live.length ? live.reduce((s, c) => s + c.roas, 0) / live.length : 0;

  return (
    <AppShell title="Overview" subtitle={`Last updated ${new Date().toLocaleDateString("en-NG", { month: "short", day: "2-digit", year: "numeric" })}`}>
      <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="grid-4">
          <StatCard title="Live Campaigns" value={live.length} icon="megaphone" color="#39c5f4" />
          <StatCard title="Total Spend" value={formatNaira(totalSpend)} icon="wallet" color="#5b9bf5" />
          <StatCard title="Conversions" value={formatNumber(totalConversions)} icon="cart" color="#22c97e" />
          <StatCard title="Avg. ROAS" value={avgRoas ? avgRoas.toFixed(1) + "x" : "—"} icon="trendUp" color="#a78bfa" />
        </div>

        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: "#fff" }}>Active Campaigns</h3>
              <p style={{ margin: "2px 0 0", fontSize: 11, color: "var(--ink-600)" }}>{live.length} campaigns running</p>
            </div>
            <Link href="/campaigns">
              <button className="glow-btn" style={{ padding: "9px 16px", borderRadius: 10, fontSize: 12.5 }}>New Campaign</button>
            </Link>
          </div>

          {loading ? (
            <p style={{ fontSize: 12.5, color: "var(--ink-600)" }}>Loading...</p>
          ) : live.length === 0 ? (
            <div style={{ padding: 32, textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-600)" }}>No live campaigns yet.</p>
              <Link href="/campaigns">
                <button className="ghost-btn" style={{ marginTop: 12, padding: "9px 16px", borderRadius: 10, fontSize: 12.5 }}>Create your first campaign</button>
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {live.map((c) => (
                <div key={c.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderRadius: 11, background: "rgba(255,255,255,0.02)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <span className={`pill ${PLATFORM_BADGE[c.platform] || "badge-meta"}`}>{c.platform}</span>
                    <span style={{ fontSize: 13, color: "#fff", fontWeight: 500 }} className="truncate">{c.name}</span>
                  </div>
                  <span style={{ fontSize: 12.5, color: "var(--cyan-300)", fontWeight: 600 }}>{formatNaira(c.spentNaira)} / {formatNaira(c.budgetNaira)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
