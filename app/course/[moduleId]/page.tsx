import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AppNav from "@/components/AppNav";
export const dynamic = "force-dynamic";

export default async function ModulePage({ params }: { params: { moduleId: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const id = Number(params.moduleId);
  if (!Number.isInteger(id)) notFound();
  const [mod, lessons, progress] = await Promise.all([
    supabase.from("modules").select("*").eq("id", id).single(),
    supabase.from("lessons").select("id, slug, title, position, est_minutes").eq("module_id", id).order("position"),
    supabase.from("lesson_progress").select("lesson_id, status").eq("user_id", user.id),
  ]);
  if (!mod.data) notFound();
  const status = new Map((progress.data ?? []).map((p) => [p.lesson_id, p.status]));
  return (
    <>
      <AppNav active="course" />
      <main className="mx-auto max-w-3xl px-5 py-8">
        <Link href="/course" className="text-sm text-muted hover:text-ink">All modules</Link>
        <h1 className="mt-2 text-3xl">{mod.data.position}. {mod.data.title}</h1>
        <p className="mt-2 text-muted">{mod.data.description}</p>
        {(lessons.data ?? []).length === 0 ? (
          <p className="mt-8 rounded-lg border border-line bg-card p-4 text-muted">The lessons for this module are still being written. Finish the earlier modules first.</p>
        ) : (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {(lessons.data ?? []).map((l) => {
              const s = status.get(l.id);
              return (
                <li key={l.id}><Link href={`/course/lesson/${l.slug}`} className="flex items-center justify-between gap-3 py-4">
                  <span><span className="text-muted">{mod.data!.position}.{l.position}</span> {l.title}</span>
                  <span className="shrink-0 text-sm text-muted">{s === "completed" ? "Done" : s === "in_progress" ? "In progress" : `${l.est_minutes} min`}</span>
                </Link></li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}
