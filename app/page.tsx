import Link from "next/link";
import { courses, lessonKey, title } from "@/lib/curriculum";
import { QUOTE, college } from "@/lib/site";

export default function Home() {
  return (
    <div className="home">
      <figure className="home-banner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/memes/math-lady.gif" alt="" />
        <figcaption>{QUOTE}</figcaption>
      </figure>

      <div className="browse">
        {courses.map((c) => (
          <details key={c.id}>
            <summary>12 {c.title}</summary>
            {c.units.map((u) => (
              <details key={u.n} className="sub">
                <summary>Unit {u.n}: {u.title}</summary>
                <ul>
                  {u.rows.filter((r) => r.slug).map((r) => (
                    <li key={r.slug}><Link href={`/${c.id}/unit-${u.n}/${lessonKey(r.slug!)}`}>{title(r)}</Link></li>
                  ))}
                </ul>
              </details>
            ))}
            {c.id === "mcv4u" && <Link href="/mcv4u/ap" className="leaf">Advanced Placement</Link>}
          </details>
        ))}
        <details>
          <summary>11 College</summary>
          {college.units.map((u) => (
            <Link key={u.n} href={`/college/unit-${u.n}`} className="leaf">Unit {u.n}: {u.title}</Link>
          ))}
        </details>
      </div>
    </div>
  );
}
