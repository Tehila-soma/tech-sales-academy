"use client";
import { useState } from "react";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

export default function Forgot() {
  const [email, setEmail] = useState(""); const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setBusy(false);
    if (error) setError(error.message); else setSent(true);
  }
  return (
    <AuthShell title="Reset your password" subtitle="Enter your email and we will send a reset link.">
      {sent ? <p>If an account exists for <strong>{email}</strong>, a reset link is on its way.</p> : (
        <form onSubmit={submit} className="space-y-4">
          <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <button className="btn w-full" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
        </form>)}
      <p className="mt-5 text-sm"><Link className="text-accent underline" href="/login">Back to sign in</Link></p>
    </AuthShell>
  );
}
