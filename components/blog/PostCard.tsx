import type { Article } from "@/content/types";
import Image from "next/image";
import { articlePlainText, readingTime } from "@/lib/utils";
import { Pattern } from "../ui/Pattern";

export function PostCard({ article }: { article: Article }) {
  const minutes = readingTime(articlePlainText(article));
  return (
    <a className="lc" href={`/blog/${article.slug}`}>
      <div className="im">
        {article.coverUrl ? (
          <Image src={`${article.coverUrl}?auto=format&w=800`} alt={article.coverAlt} fill sizes="(min-width: 900px) 33vw, 100vw" style={{ objectFit: "cover" }} unoptimized />
        ) : (
          <Pattern />
        )}
      </div>
      <div className="bd">
        <span className="tg">{article.category}</span>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
        <div className="meta">{minutes} min de lecture</div>
      </div>
    </a>
  );
}
