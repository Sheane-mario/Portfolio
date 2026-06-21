import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { cn } from "@/lib/utils";

export type MarkdownRendererProps = {
  content: string;
  className?: string;
  enableMath?: boolean;
};

function safeLink(href: string | undefined) {
  if (!href || !URL.canParse(href, "https://portfolio.invalid")) return null;

  const url = new URL(href, "https://portfolio.invalid");

  return ["http:", "https:", "mailto:"].includes(url.protocol) ? href : null;
}

const markdownComponents: Components = {
  // Authored Markdown sits below a page H1, so an authored H1 is demoted.
  h1: ({ children }) => <h2>{children}</h2>,
  img: () => null,
  a: ({ href, children, title }) => {
    const safeHref = safeLink(href);

    if (!safeHref) return <span>{children}</span>;

    const isExternal =
      safeHref.startsWith("http://") || safeHref.startsWith("https://");

    return (
      <a
        href={safeHref}
        title={title}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noreferrer" : undefined}
      >
        {children}
        {isExternal ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    );
  },
  table: ({ children }) => (
    <div
      role="region"
      aria-label="Scrollable table"
      tabIndex={0}
      className="my-6 overflow-x-auto"
    >
      <table>{children}</table>
    </div>
  ),
};

export function MarkdownRenderer({
  content,
  className,
  enableMath = false,
}: MarkdownRendererProps) {
  return (
    <div
      className={cn(
        "markdown-content prose prose-invert max-w-3xl prose-headings:font-serif prose-headings:text-chalk prose-a:text-accent-strong prose-code:font-mono prose-pre:bg-[#080b09] prose-th:text-chalk",
        className,
      )}
      data-markdown-math={enableMath ? "enabled" : "disabled"}
    >
      <ReactMarkdown
        remarkPlugins={enableMath ? [remarkGfm, remarkMath] : [remarkGfm]}
        rehypePlugins={enableMath ? [[rehypeKatex, { throwOnError: false }]] : []}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
