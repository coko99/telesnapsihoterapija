import { Markdown } from "@/components/site/markdown";
import { VideoEmbed } from "@/components/site/video-embed";
import { safeHref } from "@/lib/content/paths";
import type { Block, Locale } from "@/lib/content/types";

export function Blocks({ blocks, locale }: { blocks: Block[]; locale: Locale }) {
  return (
    <div className="space-y-5">
      {blocks.map((block) => {
        if (block.type === "heading") {
          const Tag = block.level === 2 ? "h2" : "h3";
          return (
            <Tag key={block.id} className={`font-heading text-balance text-[#241f1c] ${block.level === 2 ? "text-3xl leading-tight sm:text-4xl" : "mt-8 text-xl leading-snug sm:text-2xl"}`}>
              {block.text}
            </Tag>
          );
        }
        if (block.type === "text") return <Markdown key={block.id}>{block.markdown}</Markdown>;
        if (block.type === "image") {
          return (
            <figure key={block.id} className="my-6">
              <img src={block.src} alt={block.alt} className="aspect-[4/3] w-full rounded-[24px] object-cover" />
              {block.caption ? <figcaption className="mt-2 text-sm text-[#5c564f]">{block.caption}</figcaption> : null}
            </figure>
          );
        }
        if (block.type === "gallery") {
          return (
            <ul key={block.id} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {block.images.map((image) => (
                <li key={image.src}>
                  <img src={image.src} alt={image.alt} className="aspect-[4/3] w-full rounded-[20px] object-cover" />
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "video") return <VideoEmbed key={block.id} url={block.url} title={block.title} locale={locale} />;
        const href = safeHref(block.href);
        if (!href) return null;
        return (
          <a key={block.id} href={href} className="inline-flex h-11 items-center rounded-full bg-[#2f4a38] px-5 text-[#f7f4ee]">
            {block.label}
          </a>
        );
      })}
    </div>
  );
}
