import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllProjectsMeta, getProjectBySlug } from "@/lib/projects";

export async function generateStaticParams() {
  const projects = await getAllProjectsMeta();
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  return (
    <article className="space-y-6">
      <Link
        href="/projetos"
        className={buttonVariants({ variant: "ghost", className: "px-0 text-muted hover:text-foreground" })}
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para Projetos
      </Link>

      <div className="grid gap-6 lg:grid-cols-[280px,1fr]">
        <aside>
          <Card className="rounded-xl border border-border bg-surface">
            <CardHeader>
              <CardTitle className="text-lg">{project.frontmatter.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted">
              <p>{project.frontmatter.descricao}</p>
              <div>
                <p className="mb-2 text-xs uppercase tracking-wide">Tecnologias</p>
                <div className="flex flex-wrap gap-2">
                  {project.frontmatter.tecnologias.map((tech) => (
                    <Badge key={tech} variant="secondary" className="font-mono text-xs">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide">Status</p>
                <p className="mt-1 text-foreground">{project.frontmatter.status}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide">Periodo</p>
                <p className="mt-1 text-foreground">{project.frontmatter.periodo}</p>
              </div>
              <Link
                href={project.frontmatter.github}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  className: "w-full bg-accent text-foreground hover:bg-accent/90",
                })}
              >
                <ExternalLink className="h-4 w-4" />
                Ver no GitHub
              </Link>
            </CardContent>
          </Card>
        </aside>

        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="prose prose-invert max-w-none prose-headings:font-semibold prose-p:text-zinc-300">
            {project.content}
          </div>
        </section>
      </div>
    </article>
  );
}
