import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { resolveImage } from "@/lib/images";

// Small Markdown renderer for admin-written text. It builds React elements, so
// any HTML in the source is shown as text and never executed.
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    last = m.index + m[0].length;
    if (m[1]) out.push(<strong key={m.index}>{inline(m[1])}</strong>);
    else if (m[2]) out.push(<em key={m.index}>{inline(m[2])}</em>);
    else if (/^(\/(?!\/)|#)/.test(m[4])) out.push(<Link key={m.index} href={m[4]} className="text-link">{m[3]}</Link>);
    else if (/^(https?:|mailto:|tel:)/.test(m[4])) out.push(<a key={m.index} href={m[4]} className="text-link" rel="noopener">{m[3]}</a>);
    else out.push(m[3]);
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const lines = (s: string[]) => s.map((l, i) => <Fragment key={i}>{i > 0 && <br />}{inline(l)}</Fragment>);

export function Markdown({ text, className = "" }: { text: string; className?: string }) {
  const blocks: ReactNode[] = [];
  const src = text.replace(/\r\n?/g, "\n").split("\n");
  let i = 0;
  const take = (re: RegExp) => { const got: string[] = []; while (i < src.length && re.test(src[i])) got.push(src[i++].replace(re, "")); return got; };
  while (i < src.length) {
    const line = src[i], key = i;
    const h = /^(#{1,4})\s+(.+)/.exec(line);
    const img = /^!\[([^\]]*)\]\(([^)]+)\)\s*$/.exec(line);
    if (!line.trim()) i++;
    // The page already has its h1, so article headings start at h2.
    else if (h) { const Tag = h[1].length <= 2 ? "h2" : "h3"; blocks.push(<Tag key={key}>{inline(h[2])}</Tag>); i++; }
    else if (img) {
      const file = resolveImage(img[2]);
      if (file) blocks.push(<div key={key} className="relative aspect-[3/2] overflow-hidden rounded-card"><Image src={file} alt={img[1]} fill sizes="(min-width: 768px) 700px, 100vw" className="object-cover" /></div>);
      i++;
    }
    else if (/^[-*]\s+/.test(line)) blocks.push(<ul key={key}>{take(/^[-*]\s+/).map((t, k) => <li key={k}>{inline(t)}</li>)}</ul>);
    else if (/^\d+[.)]\s+/.test(line)) blocks.push(<ol key={key}>{take(/^\d+[.)]\s+/).map((t, k) => <li key={k}>{inline(t)}</li>)}</ol>);
    else if (/^>\s?/.test(line)) blocks.push(<blockquote key={key}>{lines(take(/^>\s?/))}</blockquote>);
    else {
      const p: string[] = [src[i++]];
      while (i < src.length && src[i].trim() && !/^(#{1,4}\s|[-*]\s|\d+[.)]\s|>|!\[)/.test(src[i])) p.push(src[i++]);
      blocks.push(<p key={key}>{lines(p)}</p>);
    }
  }
  return <div className={`prose-site ${className}`}>{blocks}</div>;
}
