import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PostContent } from "@/components/blog/PostContent";
import { RichContent } from "@/components/blog/RichContent";
import { DonateButton } from "@/components/layout/DonateButton";
import { PageHero } from "@/components/layout/PageHero";
import { getArticle, getArticles, getGlobal, withReadingTime } from "@/lib/content";
import { formatDate } from "@/lib/utils";

/** The article that asks for donations shows the donate button at the end of its content. */
const DONATE_ARTICLE_SLUG = "faire-un-don";

export function generateStaticParams() {
  return getArticles().then((articles) => articles.map((article) => ({ slug: article.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};
  const images = article.coverUrl ? [{ url: `${article.coverUrl}?auto=format&w=1200&h=630&fit=crop`, width: 1200, height: 630, alt: article.coverAlt }] : undefined;
  return { title: article.seo.metaTitle, description: article.seo.metaDescription, openGraph: { type: "article", title: article.seo.metaTitle, description: article.seo.metaDescription, images } };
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
    ...(article.coverUrl ? { image: article.coverUrl } : {}),
  };

  return (
    <main id="contenu">
      <PageHero global={global} crumb={article.category} eyebrow={article.category} title={article.title} lead={`${formatDate(article.publishedAt)} · ${detailed.minutes} min de lecture`} />
      <section style={{ padding: "0 0 110px" }}>
        <div className="c article">
          {article.coverUrl ? (
            <div className="cover">
              <Image src={`${article.coverUrl}?auto=format&w=1520`} alt={article.coverAlt} fill priority sizes="(min-width: 800px) 760px, 100vw" style={{ objectFit: "cover" }} unoptimized />
            </div>
          ) : null}
          {article.excerpt ? <p className="chapo">{article.excerpt}</p> : null}
          {article.body ? <RichContent body={article.body} /> : <PostContent blocks={article.blocks} />}
          {article.slug === DONATE_ARTICLE_SLUG ? (
            <div className="article-don">
              <DonateButton />
            </div>
          ) : null}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
