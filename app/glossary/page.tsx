import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AppNav from "@/components/AppNav";
import GlossaryClient from "./GlossaryClient";
export const dynamic = "force-dynamic";

export default async function Glossary() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [terms, marks] = await Promise.all([
    supabase.from("glossary_terms").select("slug, term, category, full_meaning, explanation, example, vena_relevance").order("term"),
    supabase.from("bookmarks").select("ref").eq("user_id", user.id).eq("kind", "glossary_term"),
  ]);
  return (
    <>
      <AppNav active="glossary" />
      <GlossaryClient userId={user.id} terms={terms.data ?? []} bookmarked={(marks.data ?? []).map((m) => m.ref)} />
    </>
  );
}
