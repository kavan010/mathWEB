import Link from "next/link";
import { courses } from "@/lib/curriculum";
import { college } from "@/lib/site";

export function Nav() {
  return (
    <header className="nav">
      <nav className="nav-in">
        <Link href="/">HOME</Link>
        {courses.map((c) => (
          <div key={c.id} className="dd">
            <Link href={`/${c.id}`}>12 {c.title}</Link>
            <div className="dd-menu">
              {c.units.map((u) => <Link key={u.n} href={`/${c.id}/unit-${u.n}`}>Unit {u.n}</Link>)}
              {c.id === "mcv4u" && <Link href="/mcv4u/ap">Advanced Placement</Link>}
            </div>
          </div>
        ))}
        <div className="dd">
          <Link href="/college">11 College</Link>
          <div className="dd-menu">
            {college.units.map((u) => <Link key={u.n} href={`/college/unit-${u.n}`}>Unit {u.n}</Link>)}
          </div>
        </div>
      </nav>
    </header>
  );
}
