import { ExternalLink } from "lucide-react";

import { MarkdownRenderer } from "@/components/content/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CertificateImage } from "@/features/certifications/certificate-image";
import type { PublicCertification } from "@/features/certifications/certification.repository";

export function CertificationCard({
  certification,
}: {
  certification: PublicCertification;
}) {
  return (
    <Card className="p-0">
      <CertificateImage
        src={certification.certificateImageUrl}
        alt={certification.imageAltText ?? `${certification.title} certificate`}
        className="border-x-0 border-t-0"
      />
      <div className="flex flex-1 flex-col p-6">
        <CardHeader>
          <Badge variant="accent">{certification.issuer}</Badge>
          <CardTitle>{certification.title}</CardTitle>
          {certification.issueDate ? (
            <p className="text-sm text-foreground-subtle">
              Issued{" "}
              <time dateTime={certification.issueDate.toISOString()}>
                {certification.issueDate.toLocaleDateString("en", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                })}
              </time>
            </p>
          ) : null}
        </CardHeader>

        {certification.contextMarkdown ? (
          <CardContent>
            <MarkdownRenderer
              content={certification.contextMarkdown}
              className="max-w-none text-sm"
            />
          </CardContent>
        ) : null}

        <CardFooter className="flex-wrap justify-start">
          {certification.verificationUrl ? (
            <a
              href={certification.verificationUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-accent-strong underline underline-offset-4"
            >
              Verify credential
              <ExternalLink aria-hidden="true" className="size-4" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
          {certification.certificateImageUrl ? (
            <a
              href={certification.certificateImageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-4"
            >
              View full-size image
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
          {certification.credentialId ? (
            <p className="basis-full font-mono text-xs text-foreground-subtle">
              Credential ID: {certification.credentialId}
            </p>
          ) : null}
        </CardFooter>
      </div>
    </Card>
  );
}
