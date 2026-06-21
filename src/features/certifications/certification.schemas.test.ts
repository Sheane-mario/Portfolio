import { describe, expect, it } from "vitest";

import { certificationFormSchema } from "@/features/certifications/certification.schemas";

const draft = {
  title: "Machine Learning Certificate",
  issuer: "Example Academy",
  issueDate: "",
  credentialId: "",
  credentialUrl: "",
  certificateImageUrl: "",
  imageAltText: "",
  descriptionMarkdown: "",
  displayOrder: "0",
  status: "DRAFT",
  version: "0",
};

describe("certification validation", () => {
  it("allows incomplete hidden drafts", () => {
    expect(certificationFormSchema.safeParse(draft).success).toBe(true);
  });

  it("requires public content and accessible imagery before publishing", () => {
    const parsed = certificationFormSchema.safeParse({
      ...draft,
      status: "PUBLISHED",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      expect(errors.issueDate).toBeDefined();
      expect(errors.descriptionMarkdown).toBeDefined();
      expect(errors.certificateImageUrl).toBeDefined();
      expect(errors.imageAltText).toBeDefined();
    }
  });

  it("accepts a complete visible certification", () => {
    const parsed = certificationFormSchema.safeParse({
      ...draft,
      issueDate: "2026-05-15",
      credentialUrl: "https://example.com/credentials/123",
      certificateImageUrl: "https://images.example.com/certificate.webp",
      imageAltText: "Machine Learning Certificate issued by Example Academy",
      descriptionMarkdown: "Covered **supervised learning** fundamentals.",
      status: "PUBLISHED",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.issueDate).toEqual(
        new Date("2026-05-15T00:00:00.000Z"),
      );
    }
  });

  it("rejects insecure credential and certificate URLs", () => {
    expect(
      certificationFormSchema.safeParse({
        ...draft,
        credentialUrl: "http://example.com/credential",
      }).success,
    ).toBe(false);
    expect(
      certificationFormSchema.safeParse({
        ...draft,
        certificateImageUrl: "javascript:alert(1)",
      }).success,
    ).toBe(false);
  });

  it("rejects impossible calendar dates", () => {
    expect(
      certificationFormSchema.safeParse({
        ...draft,
        issueDate: "2026-02-31",
      }).success,
    ).toBe(false);
  });
});
