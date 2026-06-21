import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PlatformCard } from "@/features/links/platform-card";

describe("PlatformCard", () => {
  it("renders accessible platform identity, username, and safe external action", () => {
    const html = renderToStaticMarkup(
      <PlatformCard
        kind="cp"
        provider="CODEFORCES"
        label="Codeforces"
        handle="example"
        url="https://codeforces.com/profile/example"
      />,
    );

    expect(html).toContain("Codeforces");
    expect(html).toContain("@example");
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer"');
    expect(html).toContain("<svg");
  });
});

