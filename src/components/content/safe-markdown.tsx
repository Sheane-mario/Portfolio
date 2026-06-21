import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { MarkdownContent } from "@/components/content/markdown-content";

export function SafeMarkdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <MarkdownContent className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: "h2",
          img: () => null,
          a: ({ href, children: linkChildren }) => {
            if (!href || !URL.canParse(href, "https://portfolio.invalid")) {
              return <span>{linkChildren}</span>;
            }

            const protocol = new URL(
              href,
              "https://portfolio.invalid",
            ).protocol;

            if (!["http:", "https:", "mailto:"].includes(protocol)) {
              return <span>{linkChildren}</span>;
            }

            return <a href={href}>{linkChildren}</a>;
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </MarkdownContent>
  );
}

