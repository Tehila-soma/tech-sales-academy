import Link from "next/link";
export default function AppNav({ active }: { active: "dashboard" | "course" }) {
  const item = (href: string, label: string, key: string) => (
    <Link href={href} className={`rounded-md px-3 py-2 text-sm ${active === key ? "bg-ink text-white" : "text-ink hover:bg-card"}`}>{label}</Link>
  );
  return (
    <nav className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-5 pt-4">
      <div className="flex gap-1">{item("/dashboard", "Dashboard", "dashboard")}{item("/course", "Curriculum", "course")}</div>
      <form action="/auth/signout" method="post"><button className="rounded-md px-3 py-2 text-sm text-muted hover:text-ink">Sign out</button></form>
    </nav>
  );
}
