"use client";
import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

export default function Reset() {
  const [password, setPassword] = useState(""); const [error, setError] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    const { error } = await createClient().auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);
    window.location.href = "/dashboard";
  }
  return (
    <AuthShell title="Choose a new password" subtitle="Open this page from the link in your reset email.">
      <form onSubmit={submit} className="space-y-4">
        <input className="input" type="password" placeholder="New password (8+ characters)" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Saving…" : "Save new password"}</button>
      </form>
    </AuthShell>
  );
}
