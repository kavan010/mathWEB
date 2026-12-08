import Link from "next/link";
import { notFound } from "next/navigation";
import { courses } from "@/lib/curriculum";
import { college, courseMeta } from "@/lib/site";
import { Memes } from "@/components/Memes";

export function generateStaticParams() {
  return [...courses.map((c) => ({ course: c.id })), { course: "college" }];
}

export async function generateMetadata({ params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  const c = courses.find((x) => x.id === course);
  return { title: `${c ? `12 ${c.title}` : college.title} | math` };
}

export default async function CoursePage({ params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  const isCollege = course === "college";
  const c = courses.find((x) => x.id === course);
  if (!c && !isCollege) notFound();

  const heading = isCollege ? college.title : c!.id === "mhf4u" ? "Advanced FUNctions" : "Calculus & Vectors";
  const tagline = c?.id === "mcv4u" ? courseMeta.mcv4u.tagline : null;
  const units = isCollege ? college.units : c!.units;

  return (
    <div className="page">
      <h1>{heading}</h1>
      {tagline && <p className="tagline">{tagline}</p>}
      <Memes memes={isCollege ? college.memes : courseMeta[c!.id].memes} />
      <ul className="unit-links">
        {units.map((u) => <li key={u.n}><Link href={`/${course}/unit-${u.n}`}>Unit {u.n}: {u.title}</Link></li>)}
        {c?.id === "mcv4u" && <li><Link href="/mcv4u/ap">Advanced Placement</Link></li>}
      </ul>
    </div>
  );
}
