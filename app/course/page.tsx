import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AppNav from "@/components/AppNav";
export const dynamic = "force-dynamic";

export default async function Curriculum() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [modules, lessons, progress] = await Promise.all([
    supabase.from("modules").select("*").order("position"),
    supabase.from("lessons").select("id, module_id, est_minutes"),
    supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("status", "completed"),
  ]);
  const done = new Set((progress.data ?? []).map((p) => p.lesson_id));
  return (
    <>
      <AppNav active="course" />
      <main className="mx-auto max-w-3xl px-5 py-8">
        <h1 className="text-3xl">Curriculum</h1>
        <p className="mt-2 text-muted">Twelve modules, about six weeks at 30–60 minutes a day. Go at your own pace.</p>
        <ul className="mt-6 space-y-3">
          {(modules.data ?? []).map((m) => {
            const ls = (lessons.data ?? []).filter((l) => l.module_id === m.id);
            const d = ls.filter((l) => done.has(l.id)).length;
            const pct = ls.length ? Math.round((d / ls.length) * 100) : 0;
            return (
              <li key={m.id}>
                <Link href={`/course/${m.id}`} className="block rounded-lg border border-line bg-card p-4 transition-colors hover:border-accent">
                  <p className="text-sm text-muted">Module {m.position} · about {Math.round(m.est_minutes / 60 * 10) / 10} hours</p>
                  <p className="mt-1 font-serif text-xl">{m.title}</p>
                  <p className="mt-1 text-muted">{m.description}</p>
                  <div className="mt-3 flex items-center gap-3 text-sm text-muted">
                    <div className="h-1.5 flex-1 rounded-full bg-line"><div className="h-1.5 rounded-full bg-accent" style={{ width: `${pct}%` }} /></div>
                    <span>{ls.length ? `${d}/${ls.length} lessons` : "Lessons coming soon"}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
