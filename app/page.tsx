import Link from "next/link";
const outcomes = [
  "Speak the language of SaaS and B2B sales without guessing",
  "Explain Vena and the FP&A problem it solves to a non-finance person",
  "Research accounts, find decision-makers and run outbound sequences",
  "Handle cold calls and objections from finance professionals",
  "Qualify prospects and log your work in a Salesforce-style CRM",
  "Read your own SDR metrics and know what to improve",
];
export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:py-16">
      <p className="text-sm text-muted">The Tech Sales Academy</p>
      <h1 className="mt-4 text-4xl leading-tight sm:text-5xl">From sales beginner to confident SaaS sales professional.</h1>
      <p className="mt-5 max-w-xl text-lg text-muted">A six-week course built for someone starting as an SDR at Vena Solutions. Twelve modules, 30–60 minutes a day, and your progress follows you from laptop to phone.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/signup" className="btn">Create your account</Link>
        <Link href="/login" className="btn-ghost">Sign in</Link>
      </div>
      <h2 className="mt-14 text-2xl">By the end you will be able to</h2>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {outcomes.map((o) => (<li key={o} className="py-3 text-base">{o}</li>))}
      </ul>
      <dl className="mt-10 grid grid-cols-3 gap-4 text-sm">
        <div><dt className="text-muted">Modules</dt><dd className="font-serif text-2xl">12</dd></div>
        <div><dt className="text-muted">Recommended pace</dt><dd className="font-serif text-2xl">6 weeks</dd></div>
        <div><dt className="text-muted">Daily study</dt><dd className="font-serif text-2xl">30–60 min</dd></div>
      </dl>
    </main>
  );
}
