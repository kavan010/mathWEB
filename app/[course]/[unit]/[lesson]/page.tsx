import Link from "next/link";
import { notFound } from "next/navigation";
import { allLessons, lessonKey, lessonPath, title } from "@/lib/curriculum";
import { lessonVideos } from "@/lib/site";
import { SimHost } from "@/components/sims";
import { Tex } from "@/components/Tex";
import { YouTube } from "@/components/YouTube";

export function generateStaticParams() {
  return allLessons.map((l) => ({ course: l.course.id, unit: `unit-${l.unit.n}`, lesson: lessonKey(l.slug) }));
}

const find = (course: string, lesson: string) => allLessons.find((l) => l.course.id === course && lessonKey(l.slug) === lesson);

export async function generateMetadata({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const { course, lesson } = await params;
  const l = find(course, lesson);
  return { title: l ? `${l.title} | math` : "math" };
}

export default async function LessonPage({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const { course, lesson } = await params;
  const l = find(course, lesson);
  if (!l) notFound();
  const list = allLessons.filter((x) => x.course.id === l.course.id);
  const i = list.indexOf(l);
  const prev = list[i - 1], next = list[i + 1];
  const videos = lessonVideos[l.slug]?.videos ?? [];

  return (
    <article className="lesson">
      <Link href={`/${l.course.id}/unit-${l.unit.n}`} className="back">Unit {l.unit.n}: {l.unit.title}</Link>
      <h1>{title(l)}</h1>
      <ul className="points">{l.points?.map((p) => <li key={p}>{p}</li>)}</ul>
      {l.formula && <div className="formula"><Tex tex={l.formula} block /></div>}
      {[l.sim, ...(l.extra ?? [])].filter(Boolean).map((s) => <SimHost key={s} id={s!} />)}
      {videos.length > 0 && <div className="lesson-videos">{videos.map((v) => <YouTube key={v.id} v={v} />)}</div>}
      <nav className="pager">
        {prev ? <Link href={lessonPath(prev)}>← {prev.title}</Link> : <span />}
        {next ? <Link href={lessonPath(next)}>{next.title} →</Link> : <span />}
      </nav>
    </article>
  );
}
