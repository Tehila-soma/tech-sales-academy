import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AppNav from "@/components/AppNav";
import LessonClient from "./LessonClient";
export const dynamic = "force-dynamic";

export default async function LessonPage({ params }: { params: { slug: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: lesson } = await supabase.from("lessons").select("*").eq("slug", params.slug).single();
  if (!lesson) notFound();
  const [siblings, progress, note, bookmark] = await Promise.all([
    supabase.from("lessons").select("slug, title, position").eq("module_id", lesson.module_id).order("position"),
    supabase.from("lesson_progress").select("status, scroll_position").eq("user_id", user.id).eq("lesson_id", lesson.id).maybeSingle(),
    supabase.from("notes").select("body").eq("user_id", user.id).eq("lesson_id", lesson.id).maybeSingle(),
    supabase.from("bookmarks").select("id").eq("user_id", user.id).eq("kind", "lesson").eq("ref", lesson.slug).maybeSingle(),
  ]);
  const list = siblings.data ?? [];
  const i = list.findIndex((s) => s.slug === lesson.slug);
  return (
    <>
      <AppNav active="course" />
      <LessonClient
        userId={user.id} lesson={{ id: lesson.id, slug: lesson.slug, title: lesson.title, moduleId: lesson.module_id, content: lesson.content }}
        initial={{ status: progress.data?.status ?? null, scroll: progress.data?.scroll_position ?? 0, note: note.data?.body ?? "", bookmarked: !!bookmark.data }}
        prev={i > 0 ? list[i - 1] : null} next={i >= 0 && i < list.length - 1 ? list[i + 1] : null}
      />
    </>
  );
}
