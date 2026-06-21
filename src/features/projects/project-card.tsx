import Link from "next/link";

import { ProjectCover } from "@/features/projects/project-cover";
import type { PublicProjectCard } from "@/features/projects/project.repository";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function ProjectCard({ project }: { project: PublicProjectCard }) {
  return (
    <Card className="p-0">
      <ProjectCover
        src={project.coverImageUrl}
        alt={`${project.title} cover`}
        className="border-x-0 border-t-0"
      />
      <div className="flex flex-1 flex-col p-6">
        <CardHeader>
          <div className="flex flex-wrap gap-2">
            {project.categories.map(({ category }) => (
              <Badge key={category.id}>{category.name}</Badge>
            ))}
            {project.isFeatured ? (
              <Badge variant="accent">Featured</Badge>
            ) : null}
          </div>
          <CardTitle>
            <Link
              href={`/projects/${project.slug}`}
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {project.title}
            </Link>
          </CardTitle>
          <CardDescription>
            {project.summary ?? "A detailed case study is being prepared."}
          </CardDescription>
        </CardHeader>
        {project.technologies.length ? (
          <CardContent>
            <p className="font-mono text-xs leading-6 text-foreground-subtle">
              {project.technologies.join(" Â· ")}
            </p>
          </CardContent>
        ) : null}
        <CardFooter>
          <Link
            href={`/projects/${project.slug}`}
            className="text-sm font-semibold text-accent-strong underline decoration-accent/40 underline-offset-4"
          >
            Read case study
          </Link>
        </CardFooter>
      </div>
    </Card>
  );
}

