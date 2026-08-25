"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

const FEATURES = ["🇳🇬 Naira Billing", "🤖 AI Copy Generator", "📊 Cross-Platform ROAS", "📍 Nigeria Geo Maps", "💡 Budget Optimizer", "⚡ Social Post Boost"];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Incorrect email or password.");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div className="card fade-in" style={{ width: "100%", maxWidth: 420, padding: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 24 }}>
          <Image src="/logo.png" alt="Dozzaa" width={72} height={72} style={{ objectFit: "contain", marginBottom: 10 }} />
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
            Dozzaa<span style={{ fontSize: 10, verticalAlign: "super", color: "var(--ink-500)" }}>™</span>
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: 12.5, color: "var(--ink-500)", textAlign: "center" }}>
            Manage every ad platform, in Naira, in your language.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginBottom: 24 }}>
          {FEATURES.map((f) => (
            <span key={f} className="pill" style={{ background: "rgba(255,255,255,0.05)", color: "var(--ink-300)" }}>{f}</span>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Email Address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@business.com" />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          {error && <p style={{ margin: 0, fontSize: 12, color: "var(--red)" }}>{error}</p>}
          <button type="submit" className="glow-btn" style={{ padding: 12, borderRadius: 11, fontSize: 13.5 }} disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p style={{ margin: "18px 0 0", fontSize: 12.5, color: "var(--ink-500)", textAlign: "center" }}>
          New to Dozzaa? <Link href="/signup" style={{ color: "var(--cyan-300)", fontWeight: 600 }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}
