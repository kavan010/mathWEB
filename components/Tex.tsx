import katex from "katex";

export function Tex({ tex, block = false }: { tex: string; block?: boolean }) {
  const src = block && tex.includes("\\qquad") ? `\\begin{aligned}&${tex.split("\\qquad").join("\\\\[2pt]&")}\\end{aligned}` : tex;
  const html = katex.renderToString(src, { displayMode: block, throwOnError: false });
  return <span className={block ? "tex-block" : "tex"} dangerouslySetInnerHTML={{ __html: html }} />;
}
