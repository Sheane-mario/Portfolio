import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarkdownRenderer } from "@/components/content/markdown-renderer";

describe("MarkdownRenderer", () => {
  it("renders GFM headings, tables, task lists, and fenced code", () => {
    const html = renderToStaticMarkup(
      <MarkdownRenderer
        content={[
          "# Case study",
          "",
          "- [x] shipped",
          "",
          "| Tool | Role |",
          "| --- | --- |",
          "| Next.js | UI |",
          "",
          "```ts",
          "const safe = true;",
          "```",
        ].join("\n")}
      />,
    );

    expect(html).toContain("<h2>Case study</h2>");
    expect(html).toContain("<table>");
    expect(html).toContain('type="checkbox"');
    expect(html).toContain("<pre>");
    expect(html).toContain("language-ts");
    expect(html).toContain("const safe = true;");
    expect(html).toContain("prose prose-invert");
    expect(html).toContain('data-markdown-latex-ready="true"');
  });

  it("blocks raw HTML, unsafe links, and remote Markdown images", () => {
    const html = renderToStaticMarkup(
      <MarkdownRenderer
        content={[
          "<script>alert('x')</script>",
          "",
          "[unsafe](javascript:alert(1))",
          "",
          "![tracking pixel](https://example.com/pixel.png)",
        ].join("\n")}
      />,
    );

    expect(html).not.toContain("<script>");
    expect(html).not.toContain('href="javascript:');
    expect(html).not.toContain("<img");
  });

  it("opens external links safely while retaining relative links", () => {
    const html = renderToStaticMarkup(
      <MarkdownRenderer
        content="[External](https://example.com) and [internal](/projects)."
      />,
    );

    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer"');
    expect(html).toContain('href="/projects"');
  });
});

