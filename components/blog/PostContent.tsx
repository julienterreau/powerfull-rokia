import type { ReactNode } from "react";
import type { Block } from "@/content/types";
import { youtubeId } from "@/lib/utils";

const bullet = /^[•·\-–*]\s*/;

/** Plain text typed in Sanity: blank lines split paragraphs, lines starting with « • » become a list. */
function TextBody({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let lines: string[] = [];
  let items: string[] = [];
  const flushLines = () => {
    if (lines.length) nodes.push(<p key={nodes.length}>{lines.flatMap((line, index) => (index ? [<br key={index} />, line] : [line]))}</p>);
    lines = [];
  };
  const flushItems = () => {
    if (items.length) nodes.push(<ul key={nodes.length}>{items.map((item, index) => <li key={index}>{item}</li>)}</ul>);
    items = [];
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      flushLines();
      flushItems();
    } else if (bullet.test(line)) {
      flushLines();
      items.push(line.replace(bullet, ""));
    } else if (items.length && !/[.:!?»)]$/.test(items[items.length - 1])) {
      // The previous bullet stops mid-sentence: this line continues it.
      items[items.length - 1] += ` ${line}`;
    } else {
      flushItems();
      lines.push(line);
    }
  }
  flushLines();
  flushItems();
  return <>{nodes}</>;
}

export function PostContent({ blocks }: { blocks: Block[] }) {
  return (
    <div className="body">
      {blocks.map((block, index) => {
        if (block.type === "paragraph") return <TextBody key={index} text={block.text} />;
        if (block.type === "heading") return <h2 key={index}>{block.text}</h2>;
        if (block.type === "quote") return <blockquote className="pull" key={index}>{block.text}</blockquote>;
        if (block.type === "note") return <aside className="note" key={index}><TextBody text={block.text} /></aside>;
        if (block.type === "verse") {
          return (
            <figure className="verse" key={index} style={{ padding: "36px 0" }}>
              <div className="ar" dir="rtl" lang="ar">{block.arabic}</div>
              <blockquote>« {block.translation} »</blockquote>
              <cite>{block.reference}</cite>
            </figure>
          );
        }
        const id = youtubeId(block.url);
        return id ? (
          <div key={index} className="frame" style={{ marginTop: 24, borderRadius: 18, overflow: "hidden", aspectRatio: "16/9" }}>
            <iframe title={block.title} src={`https://www.youtube-nocookie.com/embed/${id}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen style={{ width: "100%", height: "100%", border: 0 }} />
          </div>
        ) : null;
      })}
    </div>
  );
}
