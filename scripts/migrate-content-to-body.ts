/**
 * Copies each article's legacy « content » blocks into the rich « body » field (Portable Text).
 * Additive: « content » is left untouched, articles that already have a body are skipped.
 *
 *   node --env-file=.env --experimental-strip-types scripts/migrate-content-to-body.ts          # dry run
 *   node --env-file=.env --experimental-strip-types scripts/migrate-content-to-body.ts --apply  # write
 */
import { randomUUID } from "node:crypto";
import { createClient } from "@sanity/client";

type Legacy = { blockType?: string | null; text?: string; arabic?: string; translation?: string; reference?: string; url?: string; title?: string };
type Span = { _type: "span"; _key: string; text: string; marks: string[] };
type TextBlock = { _type: "block"; _key: string; style: string; markDefs: []; children: Span[]; listItem?: "bullet"; level?: number };
type Embed = { _type: "youtubeEmbed"; _key: string; url: string; title?: string };

const key = () => randomUUID().replace(/-/g, "").slice(0, 12);
const bullet = /^[•·\-–*]\s*/;

function textBlock(text: string, style = "normal", list = false): TextBlock {
  return {
    _type: "block",
    _key: key(),
    style,
    markDefs: [],
    children: [{ _type: "span", _key: key(), text, marks: [] }],
    ...(list ? { listItem: "bullet" as const, level: 1 } : {}),
  };
}

/** Blank lines split paragraphs, « • » lines become list items, single line breaks are kept. */
function paragraphs(text: string, style = "normal"): TextBlock[] {
  const out: TextBlock[] = [];
  let lines: string[] = [];
  let items: string[] = [];
  const flushLines = () => {
    if (lines.length) out.push(textBlock(lines.join("\n"), style));
    lines = [];
  };
  const flushItems = () => {
    out.push(...items.map((item) => textBlock(item, "normal", true)));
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
      items[items.length - 1] += ` ${line}`;
    } else {
      flushItems();
      lines.push(line);
    }
  }
  flushLines();
  flushItems();
  return out;
}

function convert(rows: Legacy[]): (TextBlock | Embed)[] {
  return rows.flatMap((row): (TextBlock | Embed)[] => {
    const text = (row.text || "").trim();
    switch (row.blockType) {
      case "heading":
        return /\n/.test(text) || text.length > 140 ? paragraphs(text) : text ? [textBlock(text, "h2")] : [];
      case "quote":
        return text ? paragraphs(text, "blockquote") : [];
      case "verse":
        return [row.arabic, row.translation && `« ${row.translation} »`, row.reference]
          .filter((part): part is string => Boolean(part && part.trim()))
          .map((part) => textBlock(part.trim(), "blockquote"));
      case "youtube":
        return row.url ? [{ _type: "youtubeEmbed", _key: key(), url: row.url, ...(row.title ? { title: row.title } : {}) }] : [];
      default:
        return text ? paragraphs(text) : [];
    }
  });
}

const apply = process.argv.includes("--apply");
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2026-10-22",
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
});

const docs = await client.fetch<{ _id: string; title?: string; content?: Legacy[] }[]>(
  `*[_type == "article" && count(content) > 0 && count(coalesce(body, [])) == 0]{ _id, title, content }`,
);

for (const doc of docs) {
  const body = convert(doc.content || []);
  console.log(`${apply ? "MIGRATE" : "DRY RUN"} ${doc._id} « ${doc.title} » : ${doc.content?.length} bloc(s) → ${body.length} paragraphe(s)`);
  if (apply && body.length) await client.patch(doc._id).set({ body }).commit();
}
console.log(docs.length ? (apply ? "Terminé." : "Rien n'a été écrit. Relancez avec --apply.") : "Aucun article à migrer.");
