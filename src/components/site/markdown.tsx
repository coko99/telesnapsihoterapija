import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { safeHref } from "@/lib/content/paths";

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-calm text-[1.05rem] leading-8 text-[#3a342f]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children: label }) => {
            const safe = safeHref(href);
            if (!safe) return <span>{label}</span>;
            const external = safe.startsWith("http");
            return (
              <a href={safe} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {label}
              </a>
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
