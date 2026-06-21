import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarkdownContent } from "@/components/content/markdown-content";
import { SafeMarkdown } from "@/components/content/safe-markdown";
import { HeroSection } from "@/components/sections/hero-section";
import { SectionContainer } from "@/components/sections/section-container";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

describe("public design system components", () => {
  it("renders the hero with one primary heading and conventional actions", () => {
    const html = renderToStaticMarkup(
      <HeroSection
        fullName="Ada Example"
        headline="Data scientist"
        shortBio="A concise introduction."
        interests={["AI/ML", "Research"]}
      />,
    );

    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("Ada Example");
    expect(html).toContain("AI/ML");
    expect(html).toContain("View projects");
    expect(html).toContain('href="/about"');
  });

  it("renders semantic section, card, and badge primitives", () => {
    const html = renderToStaticMarkup(
      <SectionContainer eyebrow="01 / TEST" title="Section title">
        <Card>
          <CardTitle>Card title</CardTitle>
          <CardDescription>Card description</CardDescription>
          <Badge variant="success">Published</Badge>
        </Card>
      </SectionContainer>,
    );

    expect(html).toContain("<section");
    expect(html).toContain("<article");
    expect(html).toContain("Published");
    expect(html).toContain("text-success");
  });

  it("provides reusable Markdown and empty-state wrappers", () => {
    const html = renderToStaticMarkup(
      <>
        <MarkdownContent>
          <h2>Rendered writing</h2>
        </MarkdownContent>
        <EmptyState
          title="Nothing published yet"
          description="New work will appear here."
        />
      </>,
    );

    expect(html).toContain('class="markdown-content"');
    expect(html).toContain("Nothing published yet");
    expect(html).toContain("border-dashed");
  });

  it("renders safe Markdown without raw HTML or unsafe links", () => {
    const html = renderToStaticMarkup(
      <SafeMarkdown>
        {"## About\n\n<script>alert('x')</script>\n\n[unsafe](javascript:alert(1))"}
      </SafeMarkdown>,
    );

    expect(html).toContain("<h2>About</h2>");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain('href="javascript:');
  });
});
