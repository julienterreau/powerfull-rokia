import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostContent } from "@/components/blog/PostContent";
import { PageHero } from "@/components/layout/PageHero";
import { getArticle, getArticles, getGlobal, withReadingTime } from "@/lib/content";
import { formatDate } from "@/lib/utils";

export function generateStaticParams() {
  return getArticles().then((articles) => articles.map((article) => ({ slug: article.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};
  return { title: article.seo.metaTitle, description: article.seo.metaDescription, openGraph: { type: "article", title: article.seo.metaTitle, description: article.seo.metaDescription } };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const global = await getGlobal();
  const detailed = withReadingTime(article);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.publishedAt,
    author: { "@type": "Organization", name: article.author },
    description: article.excerpt,
  };

  return (
    <main id="contenu">
      <PageHero global={global} crumb={article.category} eyebrow={article.category} title={article.title} lead={`${formatDate(article.publishedAt)} · ${detailed.minutes} min de lecture`} />
      <section style={{ padding: "0 0 110px" }}>
        <div className="c article">
          <PostContent blocks={article.blocks} />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
