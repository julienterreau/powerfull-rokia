import type { Article } from "@/content/types";
import Image from "next/image";
import { articlePlainText, readingTime } from "@/lib/utils";
import { Button } from "../ui/Button";
import { Pattern } from "../ui/Pattern";

export function FeaturedPost({ article, kicker, readLabel }: { article: Article; kicker: string; readLabel: string }) {
  const minutes = readingTime(articlePlainText(article));
  return (
    <article className="feat">
      <div className="im">
        {article.coverUrl ? (
          <Image src={`${article.coverUrl}?auto=format&w=1200`} alt={article.coverAlt} fill sizes="(min-width: 900px) 50vw, 100vw" style={{ objectFit: "cover" }} unoptimized />
        ) : (
          <Pattern />
        )}
      </div>
      <div className="bd">
        <span className="tg">
          {kicker} · {article.category}
        </span>
        <h2>{article.title}</h2>
        <p>{article.excerpt}</p>
        <span className="meta">{minutes} min de lecture</span>
        <div style={{ marginTop: 26 }}>
          <Button label={readLabel} url={`/blog/${article.slug}`} variant="primary" />
        </div>
      </div>
    </article>
  );
}
