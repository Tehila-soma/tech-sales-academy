"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Content = {
  objectives: string[]; intro: string; sections: { h: string; body: string[] }[];
  terms: { t: string; d: string }[]; examples: string[]; vena: string; scenario: string;
  mistakes: string[]; takeaways: string[]; check: string[]; exercise: string;
};
type Nav = { slug: string; title: string } | null;

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mt-10 text-2xl">{children}</h2>;
const UL = ({ items }: { items: string[] }) => <ul className="mt-3 list-disc space-y-2 pl-5">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

export default function LessonClient({ userId, lesson, initial, prev, next }: {
  userId: string; lesson: { id: number; slug: string; title: string; moduleId: number; content: Content };
  initial: { status: string | null; scroll: number; note: string; bookmarked: boolean }; prev: Nav; next: Nav;
}) {
  const sb = useRef(createClient()).current;
  const c = lesson.content;
  const [status, setStatus] = useState(initial.status);
  const [bookmarked, setBookmarked] = useState(initial.bookmarked);
  const [note, setNote] = useState(initial.note);
  const [noteState, setNoteState] = useState<"saved" | "saving" | "error">("saved");
  const [busy, setBusy] = useState(false);
  const noteTimer = useRef<ReturnType<typeof setTimeout>>();
  const scrollTimer = useRef<ReturnType<typeof setTimeout>>();

  // Open lesson: record that you are here, then jump back to where you stopped
  useEffect(() => {
    (async () => {
      if (initial.status) await sb.from("lesson_progress").update({ last_accessed_at: new Date().toISOString() }).eq("user_id", userId).eq("lesson_id", lesson.id);
      else { await sb.from("lesson_progress").insert({ user_id: userId, lesson_id: lesson.id, status: "in_progress" }); setStatus("in_progress"); }
    })();
    if (initial.scroll > 0.02) setTimeout(() => window.scrollTo(0, initial.scroll * (document.body.scrollHeight - window.innerHeight)), 150);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save scroll position automatically
  useEffect(() => {
    const onScroll = () => {
      clearTimeout(scrollTimer.current);
      scrollTimer.current = setTimeout(() => {
        const max = document.body.scrollHeight - window.innerHeight;
        if (max > 0) sb.from("lesson_progress").update({ scroll_position: Math.min(1, window.scrollY / max), last_accessed_at: new Date().toISOString() }).eq("user_id", userId).eq("lesson_id", lesson.id).then(() => {});
      }, 1200);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sb, userId, lesson.id]);

  // Count study time: one minute logged for each minute this tab is visible
  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === "visible") sb.rpc("log_study_minute").then(() => {}); }, 60000);
    return () => clearInterval(t);
  }, [sb]);

  function onNote(v: string) {
    setNote(v); setNoteState("saving"); clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(async () => {
      const { error } = await sb.from("notes").upsert({ user_id: userId, lesson_id: lesson.id, body: v, updated_at: new Date().toISOString() }, { onConflict: "user_id,lesson_id" });
      setNoteState(error ? "error" : "saved");
    }, 800);
  }
  async function toggleBookmark() {
    const was = bookmarked; setBookmarked(!was);
    const { error } = was
      ? await sb.from("bookmarks").delete().eq("user_id", userId).eq("kind", "lesson").eq("ref", lesson.slug)
      : await sb.from("bookmarks").insert({ user_id: userId, kind: "lesson", ref: lesson.slug });
    if (error) setBookmarked(was);
  }
  async function complete() {
    setBusy(true);
    const { error } = await sb.from("lesson_progress").update({ status: "completed", completed_at: new Date().toISOString() }).eq("user_id", userId).eq("lesson_id", lesson.id);
    setBusy(false); if (!error) setStatus("completed");
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-8 text-[17px] leading-relaxed">
      <div className="flex items-start justify-between gap-3">
        <Link href={`/course/${lesson.moduleId}`} className="text-sm text-muted hover:text-ink">Back to module</Link>
        <button onClick={toggleBookmark} aria-label="Bookmark lesson" className="flex items-center gap-1 text-sm text-muted hover:text-ink">
          {bookmarked ? <BookmarkCheck size={18} className="text-accent" /> : <Bookmark size={18} />}{bookmarked ? "Bookmarked" : "Bookmark"}
        </button>
      </div>
      <h1 className="mt-3 text-3xl leading-tight">{lesson.title}</h1>

      <H>What you will learn</H><UL items={c.objectives} />
      <p className="mt-6">{c.intro}</p>
      {c.sections.map((s) => (<section key={s.h}><H>{s.h}</H>{s.body.map((p) => <p key={p.slice(0, 40)} className="mt-3">{p}</p>)}</section>))}

      <H>Terms in this lesson</H>
      <dl className="mt-3 divide-y divide-line border-y border-line">
        {c.terms.map((t) => (<div key={t.t} className="py-3"><dt className="font-medium">{t.t}</dt><dd className="text-muted">{t.d}</dd></div>))}
      </dl>

      <H>Examples</H><UL items={c.examples} />
      <H>How this applies to your role at Vena</H><p className="mt-3">{c.vena}</p>
      <H>A situation you might face</H><p className="mt-3">{c.scenario}</p>
      <H>Common beginner mistakes</H><UL items={c.mistakes} />
      <H>Key takeaways</H><UL items={c.takeaways} />
      <H>Check yourself</H>
      <p className="mt-3 text-muted">Answer these in your own words in the notes box below. Scored quizzes with explanations arrive in a later phase.</p>
      <ol className="mt-3 list-decimal space-y-2 pl-5">{c.check.map((q) => <li key={q}>{q}</li>)}</ol>
      <H>Practical exercise</H><p className="mt-3">{c.exercise}</p>

      <H>Your notes</H>
      <textarea value={note} onChange={(e) => onNote(e.target.value)} rows={6} className="input mt-3" placeholder="Write notes or your answers here. They save automatically and follow you to every device." />
      <p className="mt-1 text-sm text-muted">{noteState === "saving" ? "Saving…" : noteState === "error" ? "Could not save. Check your connection." : "Saved"}</p>

      <div className="mt-10">
        {status === "completed"
          ? <p className="flex items-center gap-2 text-accent"><Check size={20} /> Lesson complete</p>
          : <button onClick={complete} disabled={busy} className="btn w-full sm:w-auto">{busy ? "Saving…" : "Mark lesson complete"}</button>}
      </div>
      <div className="mt-8 flex justify-between gap-3 border-t border-line pt-5 text-sm">
        {prev ? <Link href={`/course/lesson/${prev.slug}`} className="text-accent underline">Previous: {prev.title}</Link> : <span />}
        {next ? <Link href={`/course/lesson/${next.slug}`} className="text-right text-accent underline">Next: {next.title}</Link> : <span />}
      </div>
    </main>
  );
}
