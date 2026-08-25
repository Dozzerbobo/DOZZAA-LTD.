import { Icon } from "./Icon";

export function StatCard({ title, value, change, icon, color }: { title: string; value: string | number; change?: string; icon: string; color: string }) {
  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <div style={{ width: 30, height: 30, borderRadius: 9, background: `${color}22`, display: "flex", alignItems: "center", justifyContent: "center", color }}>
          <Icon name={icon} size={15} />
        </div>
        <p style={{ margin: 0, fontSize: 11.5, color: "var(--ink-500)", fontWeight: 500 }}>{title}</p>
      </div>
      <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#fff" }}>{value}</p>
      {change && <p style={{ margin: "4px 0 0", fontSize: 11, color: "var(--ink-600)" }}>{change}</p>}
    </div>
  );
}
