"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", businessName: "", email: "", phone: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Something went wrong. Please try again.");
      setLoading(false);
      return;
    }

    const signInRes = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
    setLoading(false);
    if (signInRes?.error) {
      router.push("/login");
      return;
    }
    router.push("/dashboard");
  }

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div className="card fade-in" style={{ width: "100%", maxWidth: 440, padding: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 24 }}>
          <Image src="/logo.png" alt="Dozzaa" width={64} height={64} style={{ objectFit: "contain", marginBottom: 10 }} />
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Create your Dozzaa account</h1>
          <p style={{ margin: "6px 0 0", fontSize: 12.5, color: "var(--ink-500)", textAlign: "center" }}>
            Launch your first campaign in minutes.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Full Name</label>
            <input type="text" required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Paul Sampson" />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Business Name</label>
            <input type="text" value={form.businessName} onChange={(e) => update("businessName", e.target.value)} placeholder="Your business name" />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Email Address</label>
            <input type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@business.com" />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Phone Number</label>
            <input type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+234..." />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--ink-400)", marginBottom: 6 }}>Password</label>
            <input type="password" required minLength={8} value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="At least 8 characters" />
          </div>
          {error && <p style={{ margin: 0, fontSize: 12, color: "var(--red)" }}>{error}</p>}
          <button type="submit" className="glow-btn" style={{ padding: 12, borderRadius: 11, fontSize: 13.5 }} disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p style={{ margin: "18px 0 0", fontSize: 12.5, color: "var(--ink-500)", textAlign: "center" }}>
          Already have an account? <Link href="/login" style={{ color: "var(--cyan-300)", fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
