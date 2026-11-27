import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AppNav from "@/components/AppNav";

export const dynamic = "force-dynamic";

function streak(dates: string[]) {
  const set = new Set(dates);
  const d = new Date(); let n = 0;
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1); // today not required yet
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export default async function Dashboard() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profile, modules, lessons, progress, sessions, last] = await Promise.all([
    supabase.from("profiles").select("full_name, daily_goal_minutes").eq("id", user.id).single(),
    supabase.from("modules").select("id, position, title").order("position"),
    supabase.from("lessons").select("id, module_id, position, slug, title").order("module_id").order("position"),
    supabase.from("lesson_progress").select("lesson_id, status").eq("user_id", user.id),
    supabase.from("study_sessions").select("study_date, minutes").eq("user_id", user.id),
    supabase.from("lesson_progress").select("status, lessons(slug, title)").eq("user_id", user.id).order("last_accessed_at", { ascending: false }).limit(1),
  ]);

  const allLessons = lessons.data ?? [];
  const doneIds = new Set((progress.data ?? []).filter((p) => p.status === "completed").map((p) => p.lesson_id));
  const completed = allLessons.filter((l) => doneIds.has(l.id)).length;
  const pct = allLessons.length ? Math.round((completed / allLessons.length) * 100) : 0;
  const rows = sessions.data ?? [];
  const minutes = rows.reduce((s, r) => s + r.minutes, 0);
  const today = new Date().toISOString().slice(0, 10);
  const todayMin = rows.filter((r) => r.study_date === today).reduce((s, r) => s + r.minutes, 0);
  const goal = profile.data?.daily_goal_minutes ?? 45;
  const name = profile.data?.full_name?.split(" ")[0] ?? "there";
  const lastRow: any = last.data?.[0];
  const lastLesson = lastRow?.lessons;
  const nextLesson = allLessons.find((l) => !doneIds.has(l.id));
  const target = lastLesson && lastRow.status !== "completed" ? { ...lastLesson, label: "Continue learning" } : nextLesson ? { ...nextLesson, label: lastLesson ? "Start next lesson" : "Start your first lesson" } : null;

  return (
    <>
      <AppNav active="dashboard" />
      <main className="mx-auto max-w-3xl px-5 py-8">
        <h1 className="text-3xl">Welcome back, {name}</h1>

        {target && (
          <Link href={`/course/lesson/${target.slug}`} className="mt-6 block rounded-lg bg-ink p-5 text-white transition-colors hover:bg-accentdark">
            <p className="text-sm text-white/70">{target.label}</p>
            <p className="mt-1 font-serif text-xl">{target.title}</p>
          </Link>
        )}

        <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[["Course complete", `${pct}%`], ["Lessons done", `${completed}/${allLessons.length}`], ["Study time", `${minutes} min`], ["Day streak", `${streak(rows.map((r) => r.study_date))}`]].map(([l, v]) => (
            <div key={l} className="rounded-lg border border-line bg-card p-4"><p className="text-sm text-muted">{l}</p><p className="mt-1 font-serif text-2xl">{v}</p></div>
          ))}
        </section>

        <section className="mt-6 rounded-lg border border-line bg-card p-4">
          <div className="flex justify-between text-sm"><span>Today&apos;s goal</span><span className="text-muted">{todayMin} of {goal} min</span></div>
          <div className="mt-2 h-2 rounded-full bg-line"><div className="h-2 rounded-full bg-accent" style={{ width: `${Math.min(100, (todayMin / goal) * 100)}%` }} /></div>
        </section>

        <h2 className="mt-10 text-xl">Your modules</h2>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {(modules.data ?? []).map((m) => {
            const ls = allLessons.filter((l) => l.module_id === m.id);
            const d = ls.filter((l) => doneIds.has(l.id)).length;
            return (
              <li key={m.id}><Link href={`/course/${m.id}`} className="flex items-center justify-between gap-3 py-3">
                <span>{m.position}. {m.title}</span>
                <span className="shrink-0 text-sm text-muted">{ls.length ? `${d}/${ls.length}` : "Coming soon"}</span>
              </Link></li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
