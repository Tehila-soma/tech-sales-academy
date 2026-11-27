"use client";
import { useMemo, useRef, useState } from "react";
import { Bookmark, BookmarkCheck, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Term = { slug: string; term: string; category: string; full_meaning: string; explanation: string; example: string; vena_relevance: string };

export default function GlossaryClient({ userId, terms, bookmarked }: { userId: string; terms: Term[]; bookmarked: string[] }) {
  const sb = useRef(createClient()).current;
  const [q, setQ] = useState(""); const [cat, setCat] = useState("All"); const [saved, setSaved] = useState(new Set(bookmarked)); const [onlySaved, setOnlySaved] = useState(false);
  const cats = useMemo(() => ["All", ...Array.from(new Set(terms.map((t) => t.category))).sort()], [terms]);
  const shown = terms.filter((t) => (cat === "All" || t.category === cat) && (!onlySaved || saved.has(t.slug)) &&
    (t.term + " " + t.full_meaning + " " + t.explanation).toLowerCase().includes(q.toLowerCase()));

  async function toggle(slug: string) {
    const was = saved.has(slug); const next = new Set(saved); was ? next.delete(slug) : next.add(slug); setSaved(next);
    const { error } = was
      ? await sb.from("bookmarks").delete().eq("user_id", userId).eq("kind", "glossary_term").eq("ref", slug)
      : await sb.from("bookmarks").insert({ user_id: userId, kind: "glossary_term", ref: slug });
    if (error) setSaved(saved);
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-8">
      <h1 className="text-3xl">Glossary</h1>
      <p className="mt-2 text-muted">{terms.length} terms and growing. Tap the bookmark to save the hard ones.</p>
      <div className="relative mt-5">
        <Search size={18} className="absolute left-3 top-3.5 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms" className="input pl-10" />
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${cat === c ? "border-ink bg-ink text-white" : "border-line bg-card"}`}>{c}</button>
        ))}
        <button onClick={() => setOnlySaved(!onlySaved)} className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${onlySaved ? "border-accent bg-accent text-white" : "border-line bg-card"}`}>Saved only</button>
      </div>
      <ul className="mt-5 space-y-3">
        {shown.map((t) => (
          <li key={t.slug} className="rounded-lg border border-line bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div><p className="font-serif text-xl">{t.term}</p><p className="text-sm text-muted">{t.category}</p></div>
              <button onClick={() => toggle(t.slug)} aria-label="Bookmark term" className="p-1 text-muted hover:text-ink">
                {saved.has(t.slug) ? <BookmarkCheck size={20} className="text-accent" /> : <Bookmark size={20} />}
              </button>
            </div>
            <dl className="mt-3 space-y-2 text-[15px]">
              <div><dt className="text-sm text-muted">Meaning</dt><dd>{t.full_meaning}</dd></div>
              <div><dt className="text-sm text-muted">In plain English</dt><dd>{t.explanation}</dd></div>
              <div><dt className="text-sm text-muted">Example</dt><dd>{t.example}</dd></div>
              <div><dt className="text-sm text-muted">At Vena</dt><dd>{t.vena_relevance}</dd></div>
            </dl>
          </li>
        ))}
        {shown.length === 0 && <li className="text-muted">No terms match.</li>}
      </ul>
    </main>
  );
}
