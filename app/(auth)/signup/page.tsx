"use client";
import { useState } from "react";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

export default function SignUp() {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    const { data, error } = await createClient().auth.signUp({
      email, password,
      options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard` },
    });
    setBusy(false);
    if (error) return setError(error.message);
    if (data.session) window.location.href = "/dashboard"; else setDone(true);
  }
  if (done) return (<AuthShell title="Check your email"><p>We sent a confirmation link to <strong>{email}</strong>. Open it on any device to finish creating your account.</p></AuthShell>);
  return (
    <AuthShell title="Create your account" subtitle="Your progress is saved to this account.">
      <form onSubmit={submit} className="space-y-4">
        <input className="input" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
        <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        <input className="input" type="password" placeholder="Password (8+ characters)" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="mt-5 text-sm text-muted">Already registered? <Link className="text-accent underline" href="/login">Sign in</Link></p>
    </AuthShell>
  );
}
