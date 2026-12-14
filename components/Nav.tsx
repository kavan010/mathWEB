import Link from "next/link";
import { courses } from "@/lib/curriculum";
import { college } from "@/lib/site";

// Short unit names for the dropdown.
const short: Record<string, string[]> = {
  mhf4u: ["Algebraic Tools", "Exponents & Logs", "Polynomial & Log Graphs", "Rational Functions", "Trig Graphs", "Trig Identities", "Combining Functions", "Rates of Change"],
  mcv4u: ["Limits", "Derivatives", "Curve Sketching", "Derivative Apps", "Exp & Trig Derivatives", "Vectors", "Vector Apps", "Lines & Planes", "Intersections"],
  college: ["Trig", "Quadratics I", "Quadratics II", "Statistics", "Probability", "Exponentials", "Finance"],
};

function UnitLink({ href, n, name }: { href: string; n: number; name?: string }) {
  return <Link href={href}>Unit {n}{name && <span className="dd-sub"> · {name}</span>}</Link>;
}

export function Nav() {
  return (
    <header className="nav">
      <nav className="nav-in">
        <Link href="/">HOME</Link>
        {courses.map((c) => (
          <div key={c.id} className="dd">
            <Link href={`/${c.id}`}>12 {c.title}</Link>
            <div className="dd-menu">
              {c.units.map((u) => <UnitLink key={u.n} href={`/${c.id}/unit-${u.n}`} n={u.n} name={short[c.id]?.[u.n - 1]} />)}
              {c.id === "mcv4u" && <Link href="/mcv4u/ap">Advanced Placement</Link>}
              <Link href={`/${c.id}/final-exam`}>Final Exam Questions</Link>
            </div>
          </div>
        ))}
        <div className="dd">
          <Link href="/college">11 College</Link>
          <div className="dd-menu">
            {college.units.map((u) => <UnitLink key={u.n} href={`/college/unit-${u.n}`} n={u.n} name={short.college[u.n - 1]} />)}
          </div>
        </div>
      </nav>
    </header>
  );
}
