"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatNaira } from "@/lib/format";

type Campaign = {
  id: string;
  name: string;
  platform: string;
  status: string;
  objective: string;
  budgetNaira: number;
  spentNaira: number;
  targetLocations: string[];
};

const PLATFORM_BADGE: Record<string, string> = { meta: "badge-meta", google: "badge-google", tiktok: "badge-tiktok", twitter: "badge-twitter" };
const STATUS_PILL: Record<string, string> = { live: "status-live", paused: "status-paused", draft: "status-draft", ended: "status-completed" };
const NIGERIAN_STATES = ["Lagos", "Abuja", "Rivers", "Kano", "Oyo", "Anambra", "Delta", "Kaduna", "Enugu", "Edo"];

const emptyForm = { name: "", platform: "meta", objective: "sales", budgetNaira: "", targetLocations: [] as string[], startDate: new Date().toISOString().slice(0, 10) };

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  function load() {
    setLoading(true);
    fetch("/api/campaigns")
      .then((r) => r.json())
      .then((data) => setCampaigns(data.campaigns || []))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function toggleLocation(loc: string) {
    setForm((f) => ({ ...f, targetLocations: f.targetLocations.includes(loc) ? f.targetLocations.filter((l) => l !== loc) : [...f.targetLocations, loc] }));
  }

  async function handleSave() {
    setSaving(true);
    await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, budgetNaira: parseInt(form.budgetNaira, 10) || 0 }),
    });
    setSaving(false);
    setModalOpen(false);
    setForm(emptyForm);
    load();
  }

  return (
    <AppShell title="Campaigns" subtitle="Manage all your ad campaigns">
      <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button className="glow-btn" style={{ padding: "10px 18px", borderRadius: 11, fontSize: 13 }} onClick={() => setModalOpen(true)}>
            + New Campaign
          </button>
        </div>

        <div className="card table-scroll">
          {loading ? (
            <p style={{ padding: 24, fontSize: 12.5, color: "var(--ink-600)" }}>Loading...</p>
          ) : campaigns.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 13, color: "var(--ink-600)" }}>No campaigns yet — create your first one above.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Campaign</th><th>Platform</th><th>Status</th><th>Budget</th><th>Spent</th><th>Locations</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.id}>
                    <td style={{ color: "#fff", fontWeight: 500 }}>{c.name}</td>
                    <td><span className={`pill ${PLATFORM_BADGE[c.platform] || "badge-meta"}`}>{c.platform}</span></td>
                    <td><span className={`pill ${STATUS_PILL[c.status] || "status-draft"}`}>{c.status}</span></td>
                    <td>{formatNaira(c.budgetNaira)}</td>
                    <td>{formatNaira(c.spentNaira)}</td>
                    <td style={{ color: "var(--ink-400)", fontSize: 12 }}>{(c.targetLocations || []).join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <div className="modal-box" style={{ padding: 22 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#fff" }}>New Campaign</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Campaign Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Ramadan Sales Blast" />
              </div>
              <div className="grid-2">
                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Platform</label>
                  <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                    <option value="meta">Meta (Facebook/Instagram)</option>
                    <option value="google">Google Ads</option>
                    <option value="tiktok">TikTok</option>
                    <option value="twitter">X (Twitter)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Objective</label>
                  <select value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })}>
                    <option value="sales">Sales</option>
                    <option value="traffic">Traffic</option>
                    <option value="awareness">Awareness</option>
                    <option value="engagement">Engagement</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Budget (₦)</label>
                <input type="number" value={form.budgetNaira} onChange={(e) => setForm({ ...form, budgetNaira: e.target.value })} placeholder="500000" />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 8 }}>Target Locations</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {NIGERIAN_STATES.map((s) => (
                    <button key={s} type="button" className={`filter-chip ${form.targetLocations.includes(s) ? "active" : ""}`} onClick={() => toggleLocation(s)}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Start Date</label>
                <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                <button className="ghost-btn" style={{ flex: 1, padding: 11, borderRadius: 10, fontSize: 13 }} onClick={() => setModalOpen(false)}>Cancel</button>
                <button className="glow-btn" style={{ flex: 1, padding: 11, borderRadius: 10, fontSize: 13 }} disabled={!form.name || !form.budgetNaira || saving} onClick={handleSave}>
                  {saving ? "Saving..." : "Create Campaign"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
