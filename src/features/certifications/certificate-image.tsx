import { Award } from "lucide-react";

import { cn } from "@/lib/utils";

export function CertificateImage({
  src,
  alt,
  className,
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[4/3] overflow-hidden border border-border bg-surface-2",
        className,
      )}
    >
      {src ? (
        // Remote hosts are owner-configured during this temporary URL phase.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="size-full object-contain" />
      ) : (
        <div
          className="grid size-full place-items-center bg-hero-field"
          aria-hidden="true"
        >
          <Award className="size-14 text-accent-strong" strokeWidth={1.2} />
        </div>
      )}
    </div>
  );
}
