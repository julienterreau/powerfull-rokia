import Image from "next/image";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { RichBlock } from "@/content/types";
import { youtubeId } from "@/lib/utils";

type ImageValue = { url?: string; alt?: string; caption?: string; dimensions?: { width?: number; height?: number } };
type EmbedValue = { url?: string; title?: string };

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p>{children}</p>,
    h2: ({ children }) => <h2>{children}</h2>,
    h3: ({ children }) => <h3>{children}</h3>,
    blockquote: ({ children }) => <blockquote className="pull">{children}</blockquote>,
  },
  list: {
    bullet: ({ children }) => <ul>{children}</ul>,
    number: ({ children }) => <ol>{children}</ol>,
  },
  marks: {
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : "";
      if (!href) return <>{children}</>;
      const external = /^https?:\/\//i.test(href);
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }: { value: ImageValue }) => {
      if (!value?.url) return null;
      const width = value.dimensions?.width || 1200;
      const height = value.dimensions?.height || 675;
      return (
        <figure className="media">
          <Image src={`${value.url}?auto=format&w=1520`} alt={value.alt || ""} width={width} height={height} sizes="(min-width: 800px) 760px, 100vw" unoptimized />
          {value.caption ? <figcaption>{value.caption}</figcaption> : null}
        </figure>
      );
    },
    youtubeEmbed: ({ value }: { value: EmbedValue }) => {
      const id = youtubeId(value?.url || "");
      if (!id) return null;
      return (
        <div className="media frame">
          <iframe
            title={value.title || "Vidéo YouTube"}
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    },
  },
};

export function RichContent({ body }: { body: RichBlock[] }) {
  return (
    <div className="body">
      <PortableText value={body as Parameters<typeof PortableText>[0]["value"]} components={components} />
    </div>
  );
}
