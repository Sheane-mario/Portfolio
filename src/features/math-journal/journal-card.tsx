import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardTitle,
} from "@/components/ui/card";
import {
  isSolvedStatus,
  solutionStatusLabels,
} from "@/features/math-journal/journal-metadata";
import type { PublicJournalCard } from "@/features/math-journal/journal.repository";

export function JournalCard({ entry }: { entry: PublicJournalCard }) {
  const solved = isSolvedStatus(entry.solutionStatus);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap gap-2">
          <Badge variant={solved ? "success" : "warning"}>
            {solved ? "Solved" : "Unsolved"}
          </Badge>
          <Badge>{solutionStatusLabels[entry.solutionStatus]}</Badge>
          {entry.aiAssistanceUsed ? <Badge variant="info">AI-assisted</Badge> : null}
        </div>
        <CardTitle>
          <Link
            href={`/math-journal/${entry.slug}`}
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            {entry.title}
          </Link>
        </CardTitle>
        <CardDescription>
          {entry.excerpt ?? "A recreational mathematics entry."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {entry.sourceName ? (
          <p className="text-sm text-foreground-subtle">
            Source: {entry.sourceName}
          </p>
        ) : null}
        {entry.topics.length ? (
          <p className="mt-3 font-mono text-xs leading-6 text-foreground-subtle">
            {entry.topics.join(" · ")}
          </p>
        ) : null}
      </CardContent>
      <CardFooter>
        <CardLink href={`/math-journal/${entry.slug}`}>Read entry</CardLink>
        {entry.publishedAt ? (
          <time
            dateTime={entry.publishedAt.toISOString()}
            className="text-xs text-foreground-subtle"
          >
            {entry.publishedAt.toLocaleDateString("en", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </time>
        ) : null}
      </CardFooter>
    </Card>
  );
}
