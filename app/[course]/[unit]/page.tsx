import Link from "next/link";
import { notFound } from "next/navigation";
import { courses, lessonKey, title } from "@/lib/curriculum";
import { AP, bonus, college, goals, lessonVideos, Video } from "@/lib/site";
import { Memes } from "@/components/Memes";
import { YouTube } from "@/components/YouTube";
import { Tex } from "@/components/Tex";

export function generateStaticParams() {
  return [
    ...courses.flatMap((c) => c.units.map((u) => ({ course: c.id, unit: `unit-${u.n}` }))),
    { course: "mcv4u", unit: "ap" },
    ...courses.map((c) => ({ course: c.id, unit: "final-exam" })),
    ...college.units.map((u) => ({ course: "college", unit: `unit-${u.n}` })),
  ];
}

const num = (unit: string) => Number(unit.replace("unit-", ""));

export async function generateMetadata({ params }: { params: Promise<{ course: string; unit: string }> }) {
  const { course, unit } = await params;
  if (unit === "ap") return { title: "Advanced Placement | math" };
  if (unit === "final-exam") return { title: "Final Exam Questions | math" };
  const u = course === "college" ? college.units.find((x) => x.n === num(unit)) : courses.find((c) => c.id === course)?.units.find((x) => x.n === num(unit));
  return { title: u ? `Unit ${u.n}: ${u.title} | math` : "math" };
}

function Goals({ list }: { list?: string[] }) {
  if (!list?.length) return null;
  return (
    <section className="goals">
      <h3>Learning Goals</h3>
      <p>By the end of this unit, you should be able to:</p>
      <ol>{list.map((g) => <li key={g}>{g}</li>)}</ol>
    </section>
  );
}

function Tile({ heading, href, video, formula }: { heading: string; href?: string; video?: Video; formula?: string }) {
  return (
    <div className="tile">
      <h2>{href ? <Link href={href}>{heading}</Link> : heading}</h2>
      {video ? <YouTube v={video} /> : href && formula ? <Link href={href} className="card"><Tex tex={formula.split("\\qquad")[0]} block /></Link> : null}
    </div>
  );
}

export default async function UnitPage({ params }: { params: Promise<{ course: string; unit: string }> }) {
  const { course, unit } = await params;

  if (course === "mcv4u" && unit === "ap") {
    return (
      <div className="page">
        <h1>{AP.title}</h1>
        <p className="tagline">{AP.tagline}</p>
        <Memes memes={AP.memes} />
      </div>
    );
  }

  if (unit === "final-exam" && courses.some((c) => c.id === course)) {
    return (
      <div className="page final-exam">
        <h1>You thought children</h1>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/memes/cat-laughing.png" alt="Cat pointing and laughing" />
      </div>
    );
  }

  if (course === "college") {
    const u = college.units.find((x) => x.n === num(unit));
    if (!u) notFound();
    return (
      <div className="page">
        <h1>Unit {u.n}: {u.title}</h1>
        <div className="tiles">{u.topics.map((t) => <Tile key={t.heading} heading={t.heading} video={t.videos[0]} />)}</div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="strip" src="/memes/calvin-hobbes.gif" alt="Calvin and Hobbes comic about math homework" loading="lazy" />
        <Goals list={u.goals} />
      </div>
    );
  }

  const c = courses.find((x) => x.id === course);
  const u = c?.units.find((x) => x.n === num(unit));
  if (!c || !u) notFound();
  const key = `${c.id}-${u.n}`;

  return (
    <div className="page">
      <h1>Unit {u.n}: {u.title}</h1>
      <div className="tiles">
        {u.rows.filter((r) => r.slug).map((r) => (
          <Tile key={r.slug} heading={title(r)} href={`/${c.id}/unit-${u.n}/${lessonKey(r.slug!)}`} video={lessonVideos[r.slug!]?.videos[0]} formula={r.formula} />
        ))}
        {bonus[key] && <Tile heading={bonus[key].heading} video={bonus[key].videos[0]} />}
      </div>
      <Goals list={goals[key]} />
    </div>
  );
}
