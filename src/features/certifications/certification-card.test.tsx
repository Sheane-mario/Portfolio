import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CertificationCard } from "@/features/certifications/certification-card";

describe("CertificationCard", () => {
  it("renders image, identity, issued date, Markdown, and credential link", () => {
    const html = renderToStaticMarkup(
      <CertificationCard
        certification={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "Machine Learning Certificate",
          issuer: "Example Academy",
          issueDate: new Date("2026-05-15T00:00:00.000Z"),
          credentialId: "ML-123",
          verificationUrl: "https://example.com/credentials/123",
          contextMarkdown: "Covered **supervised learning** fundamentals.",
          certificateImageUrl:
            "https://images.example.com/certificate.webp",
          imageAltText:
            "Machine Learning Certificate issued by Example Academy",
        }}
      />,
    );

    expect(html).toContain("Machine Learning Certificate");
    expect(html).toContain("Example Academy");
    expect(html).toContain("May 15, 2026");
    expect(html).toContain("<strong>supervised learning</strong>");
    expect(html).toContain(
      'alt="Machine Learning Certificate issued by Example Academy"',
    );
    expect(html).toContain("https://example.com/credentials/123");
    expect(html).toContain("ML-123");
  });
});
