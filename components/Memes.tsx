import type { Meme } from "@/lib/site";

export function Memes({ memes }: { memes: Meme[] }) {
  return (
    <div className="memes">
      {memes.map((m) => (
        <a key={m.src} href={m.href} target="_blank" rel="noreferrer" title={m.label}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.src} alt={m.alt} />
        </a>
      ))}
    </div>
  );
}
