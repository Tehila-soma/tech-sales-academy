import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profile, modules, lessons, done, sessions] = await Promise.all([
    supabase.from("profiles").select("full_name, daily_goal_minutes").eq("id", user.id).single(),
    supabase.from("modules").select("id", { count: "exact", head: true }),
    supabase.from("lessons").select("id", { count: "exact", head: true }),
    supabase.from("lesson_progress").select("lesson_id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "completed"),
    supabase.from("study_sessions").select("minutes").eq("user_id", user.id),
  ]);

  const totalLessons = lessons.count ?? 0;
  const completed = done.count ?? 0;
  const pct = totalLessons ? Math.round((completed / totalLessons) * 100) : 0;
  const minutes = (sessions.data ?? []).reduce((s, r) => s + (r.minutes ?? 0), 0);
  const name = profile.data?.full_name?.split(" ")[0] ?? "there";

  return (
    <main className="mx-auto max-w-3xl px-5 py-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted">The Tech Sales Academy</p>
          <h1 className="mt-1 text-3xl">Welcome back, {name}</h1>
        </div>
        <form action="/auth/signout" method="post"><button className="btn-ghost !px-3 !py-2 text-sm">Sign out</button></form>
      </header>
      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Course complete", `${pct}%`], ["Lessons done", `${completed}/${totalLessons}`], ["Study time", `${minutes} min`], ["Modules", `${modules.count ?? 0}`]].map(([l, v]) => (
          <div key={l} className="rounded-lg border border-line bg-card p-4"><p className="text-sm text-muted">{l}</p><p className="mt-1 font-serif text-2xl">{v}</p></div>
        ))}
      </section>
      {totalLessons === 0 && (
        <section className="mt-8 rounded-lg border border-line bg-card p-5">
          <h2 className="text-xl">Your account is connected</h2>
          <p className="mt-2 text-muted">The database is reachable and your profile exists. Course content arrives in Phase 2 and 3. These numbers are read live from your Supabase tables, so they will fill in as you study.</p>
        </section>
      )}
    </main>
  );
}
