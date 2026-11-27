import Link from "next/link";
export type NavKey = "dashboard" | "course" | "glossary" | "notes";
export default function AppNav({ active }: { active: NavKey }) {
  const items: [string, string, NavKey][] = [["/dashboard", "Home", "dashboard"], ["/course", "Curriculum", "course"], ["/glossary", "Glossary", "glossary"], ["/notes", "My notes", "notes"]];
  return (
    <nav className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-5 pt-4">
      <div className="flex gap-1 overflow-x-auto">
        {items.map(([href, label, key]) => (
          <Link key={key} href={href} className={`whitespace-nowrap rounded-md px-3 py-2 text-sm ${active === key ? "bg-ink text-white" : "text-ink hover:bg-card"}`}>{label}</Link>
        ))}
      </div>
      <form action="/auth/signout" method="post"><button className="whitespace-nowrap rounded-md px-3 py-2 text-sm text-muted hover:text-ink">Sign out</button></form>
    </nav>
  );
}
