"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type N = { lessonId: number; body: string; slug: string; title: string };

export default function NotesClient({ userId, notes, lessons, terms }: {
  userId: string; notes: N[]; lessons: { slug: string; title: string }[]; terms: { slug: string; term: string; explanation: string }[];
}) {
  const sb = useRef(createClient()).current;
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  const [items, setItems] = useState(notes);
  const [state, setState] = useState<Record<number, string>>({});

  function edit(id: number, body: string) {
    setItems((xs) => xs.map((n) => (n.lessonId === id ? { ...n, body } : n)));
    setState((s) => ({ ...s, [id]: "Saving…" })); clearTimeout(timers.current[id]);
    timers.current[id] = setTimeout(async () => {
      const { error } = await sb.from("notes").upsert({ user_id: userId, lesson_id: id, body, updated_at: new Date().toISOString() }, { onConflict: "user_id,lesson_id" });
      setState((s) => ({ ...s, [id]: error ? "Could not save" : "Saved" }));
    }, 800);
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-8">
      <h1 className="text-3xl">My notes and bookmarks</h1>

      <h2 className="mt-8 text-xl">Notes</h2>
      {items.length === 0 ? <p className="mt-3 text-muted">Notes you write inside a lesson will appear here.</p> : (
        <ul className="mt-3 space-y-4">
          {items.map((n) => (
            <li key={n.lessonId} className="rounded-lg border border-line bg-card p-4">
              <Link href={`/course/lesson/${n.slug}`} className="font-serif text-lg text-accent underline">{n.title}</Link>
              <textarea value={n.body} onChange={(e) => edit(n.lessonId, e.target.value)} rows={5} className="input mt-2" />
              <p className="mt-1 text-sm text-muted">{state[n.lessonId] ?? "Saved"}</p>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 text-xl">Bookmarked lessons</h2>
      {lessons.length === 0 ? <p className="mt-3 text-muted">Tap Bookmark on any lesson to save it here.</p> : (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {lessons.map((l) => <li key={l.slug}><Link href={`/course/lesson/${l.slug}`} className="block py-3">{l.title}</Link></li>)}
        </ul>
      )}

      <h2 className="mt-10 text-xl">Bookmarked terms</h2>
      {terms.length === 0 ? <p className="mt-3 text-muted">Bookmark terms in the Glossary to review them here.</p> : (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {terms.map((t) => <li key={t.slug} className="py-3"><p className="font-medium">{t.term}</p><p className="text-muted">{t.explanation}</p></li>)}
        </ul>
      )}
    </main>
  );
}
