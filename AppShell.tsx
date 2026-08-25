"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";
import { Icon } from "./Icon";

const NAV_ITEMS = [
  { route: "/dashboard", icon: "dashboard", label: "Overview" },
  { route: "/campaigns", icon: "megaphone", label: "Campaigns" },
  { route: "/analytics", icon: "barchart", label: "Analytics" },
  { route: "/budget", icon: "wallet", label: "Budget Optimizer" },
  { route: "/social", icon: "radio", label: "Social Feed & Boost" },
  { route: "/ai-tools", icon: "sparkles", label: "AI Creative Tools" },
  { route: "/geo", icon: "mappin", label: "Geo Targeting" },
  { route: "/settings", icon: "settings", label: "Settings" },
];

const MOBILE_NAV_ITEMS = [
  { route: "/dashboard", icon: "dashboard", label: "Home" },
  { route: "/campaigns", icon: "megaphone", label: "Campaigns" },
  { route: "/analytics", icon: "barchart", label: "Analytics" },
  { route: "/ai-tools", icon: "sparkles", label: "AI Tools" },
  { route: "/settings", icon: "settings", label: "Settings" },
];

export function AppShell({ title, subtitle, children }: { title: string; subtitle?: string | null; children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      {sidebarOpen && <div className="sidebar-overlay show" onClick={() => setSidebarOpen(false)} />}

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div style={{ padding: "20px 18px 14px", display: "flex", alignItems: "center", gap: 10 }}>
          <Image src="/logo.png" alt="Dozzaa" width={34} height={34} style={{ objectFit: "contain" }} />
          <span style={{ fontSize: 16, fontWeight: 800 }}>
            Dozzaa<span style={{ fontSize: 9, verticalAlign: "super", color: "var(--ink-500)" }}>™</span>
          </span>
        </div>

        <nav style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
          {NAV_ITEMS.map((item) => (
            <Link key={item.route} href={item.route} onClick={() => setSidebarOpen(false)}>
              <button className={`nav-item ${pathname === item.route ? "active" : ""}`}>
                <Icon name={item.icon} size={18} />
                {item.label}
              </button>
            </Link>
          ))}
        </nav>

        <div style={{ padding: "12px 8px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 8px 12px" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,var(--cyan-500),var(--navy-600))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff" }}>
              {(session?.user?.name || "U").charAt(0)}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 12.5, fontWeight: 600, color: "#fff" }} className="truncate">{session?.user?.name || "Loading..."}</p>
              <p style={{ margin: 0, fontSize: 11, color: "var(--ink-600)" }} className="truncate">{session?.user?.email || ""}</p>
            </div>
          </div>
          <button className="nav-item" style={{ color: "var(--ink-500)" }} onClick={() => signOut({ callbackUrl: "/login" })}>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              id="hamburger-btn"
              onClick={() => setSidebarOpen(true)}
              style={{ display: "none", background: "none", border: "none", color: "var(--ink-300)" }}
              className="hamburger-btn"
            >
              ☰
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#fff" }}>{title}</h1>
              {subtitle && <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--ink-600)" }}>{subtitle}</p>}
            </div>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>

      <nav className="bottom-nav">
        {MOBILE_NAV_ITEMS.map((item) => (
          <Link key={item.route} href={item.route}>
            <button className={`bn-item ${pathname === item.route ? "active" : ""}`}>
              <Icon name={item.icon} size={19} />
              {item.label}
            </button>
          </Link>
        ))}
      </nav>

      <style>{`@media (max-width:900px){.hamburger-btn{display:flex !important;}}`}</style>
    </div>
  );
}
