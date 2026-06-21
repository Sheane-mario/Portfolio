import { cn } from "@/lib/utils";

export function MarkdownContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("markdown-content", className)} {...props} />;
}
