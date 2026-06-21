import { ExternalLink } from "lucide-react";

import {
  type CpProviderValue,
  type SocialProviderValue,
  cpProviderMetadata,
  socialProviderMetadata,
} from "@/features/links/link-metadata";

type PlatformCardProps = {
  provider: SocialProviderValue | CpProviderValue;
  label: string;
  handle: string | null;
  url: string;
  kind: "social" | "cp";
};

export function PlatformCard({
  provider,
  label,
  handle,
  url,
  kind,
}: PlatformCardProps) {
  const metadata =
    kind === "social"
      ? socialProviderMetadata[provider as SocialProviderValue]
      : cpProviderMetadata[provider as CpProviderValue];
  const Icon = metadata.icon;

  return (
    <article className="flex h-full flex-col border border-border bg-surface-1 p-6 transition-colors hover:border-border-strong hover:bg-surface-2">
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-11 place-items-center border border-border-strong bg-background text-accent-strong">
          <Icon aria-hidden="true" className="size-5" strokeWidth={1.6} />
        </span>
        <span className="font-mono text-xs text-foreground-subtle">
          {metadata.label}
        </span>
      </div>
      <h2 className="mt-5 font-serif text-xl font-semibold text-chalk">
        {label}
      </h2>
      {handle ? (
        <p className="mt-2 font-mono text-sm text-foreground-muted">
          {handle.startsWith("@") ? handle : `@${handle}`}
        </p>
      ) : null}
      <a
        href={url}
        target={url.startsWith("http") ? "_blank" : undefined}
        rel={url.startsWith("http") ? "noreferrer" : undefined}
        className="mt-6 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-accent-strong underline decoration-accent/40 underline-offset-4"
      >
        Open {label}
        <ExternalLink aria-hidden="true" className="size-4" />
      </a>
    </article>
  );
}
