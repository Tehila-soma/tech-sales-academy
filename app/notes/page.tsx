import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AppNav from "@/components/AppNav";
import NotesClient from "./NotesClient";
export const dynamic = "force-dynamic";

export default async function Notes() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [notes, marks] = await Promise.all([
    supabase.from("notes").select("lesson_id, body, updated_at, lessons(slug, title)").eq("user_id", user.id).order("updated_at", { ascending: false }),
    supabase.from("bookmarks").select("kind, ref").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);
  const lessonSlugs = (marks.data ?? []).filter((m) => m.kind === "lesson").map((m) => m.ref);
  const termSlugs = (marks.data ?? []).filter((m) => m.kind === "glossary_term").map((m) => m.ref);
  const [ls, ts] = await Promise.all([
    lessonSlugs.length ? supabase.from("lessons").select("slug, title").in("slug", lessonSlugs) : Promise.resolve({ data: [] as any[] }),
    termSlugs.length ? supabase.from("glossary_terms").select("slug, term, explanation").in("slug", termSlugs) : Promise.resolve({ data: [] as any[] }),
  ]);
  return (
    <>
      <AppNav active="notes" />
      <NotesClient userId={user.id}
        notes={(notes.data ?? []).filter((n: any) => n.lessons).map((n: any) => ({ lessonId: n.lesson_id, body: n.body, slug: n.lessons.slug, title: n.lessons.title }))}
        lessons={ls.data ?? []} terms={ts.data ?? []} />
    </>
  );
}
