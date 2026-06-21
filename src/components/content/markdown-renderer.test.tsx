import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarkdownRenderer } from "@/components/content/markdown-renderer";

describe("MarkdownRenderer math support", () => {
  it("renders inline and block LaTeX through KaTeX when enabled", () => {
    const html = renderToStaticMarkup(
      <MarkdownRenderer
        enableMath
        content={"Inline $x^2$.\n\n$$\n\\sum_{k=1}^{n} k\n$$"}
      />,
    );

    expect(html).toContain("katex");
    expect(html).toContain("katex-display");
    expect(html).toContain("math");
  });

  it("does not enable math parsing for ordinary Markdown by default", () => {
    const html = renderToStaticMarkup(
      <MarkdownRenderer content="The price is $5." />,
    );

    expect(html).not.toContain("katex");
    expect(html).toContain("$5");
  });

  it("continues to remove authored Markdown images", () => {
    const html = renderToStaticMarkup(
      <MarkdownRenderer
        enableMath
        content="![remote](https://example.com/image.png)"
      />,
    );

    expect(html).not.toContain("<img");
  });
});
