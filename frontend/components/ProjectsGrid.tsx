"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProjectMeta } from "@/types/projects";

type ProjectsGridProps = {
  projects: ProjectMeta[];
};

export function ProjectsGrid({ projects }: ProjectsGridProps) {
  const [activeFilter, setActiveFilter] = useState<string>("Todos");

  const filters = useMemo(() => {
    const techs = new Set<string>();
    projects.forEach((project) => project.tecnologias.forEach((tech) => techs.add(tech)));
    return ["Todos", ...Array.from(techs).sort((a, b) => a.localeCompare(b, "pt-BR"))];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "Todos") return projects;
    return projects.filter((project) => project.tecnologias.includes(activeFilter));
  }, [activeFilter, projects]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            className={`rounded-full border px-3 py-1 text-xs font-mono transition-colors duration-300 ${
              activeFilter === filter
                ? "border-accent bg-accent/20 text-foreground"
                : "border-border bg-surface text-muted hover:border-accent hover:text-foreground"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map((project) => (
          <Link key={project.slug} href={`/projetos/${project.slug}`} className="group">
            <Card className="h-full rounded-xl border border-border bg-surface transition-all duration-300 group-hover:scale-[1.02] group-hover:border-accent">
              <CardHeader>
                <div className="mb-3 h-32 rounded-md border border-border bg-background/40" />
                <CardTitle className="text-base">{project.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted">{project.descricao}</p>
                <div className="flex flex-wrap gap-2">
                  {project.tecnologias.map((tech) => (
                    <Badge key={`${project.slug}-${tech}`} variant="secondary" className="font-mono text-xs">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
