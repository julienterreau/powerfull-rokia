import type { Article, BlogPreviewSection } from "@/content/types";
import { PostCard } from "../blog/PostCard";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";
import { SectionHeader } from "../ui/SectionHeader";

export function BlogPreview({ data, articles }: { data: BlogPreviewSection; articles: Article[] }) {
  const items = articles.filter((article) => article.slug && article.title).slice(0, Math.min(3, data.limit || 3));
  if (items.length === 0) return null;

  return (
    <Section className="bg-sand">
      <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center md:gap-8">
        <SectionHeader className="min-w-0 flex-1" eyebrow={data.eyebrow} title={data.title} titleAccent={data.titleAccent} />
        <Button {...data.cta} />
      </div>
      <div className="learn">
        {items.map((article) => (
          <PostCard key={article.slug} article={article} />
        ))}
      </div>
    </Section>
  );
}
