import { ProjectsGrid } from "@/components/ProjectsGrid";
import { getAllProjectsMeta } from "@/lib/projects";

export default async function ProjetosPage() {
  const projects = await getAllProjectsMeta();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Projetos</h1>
        <p className="mt-2 text-sm text-muted">Casos práticos de engenharia de dados com foco em impacto de negócio.</p>
      </div>
      <ProjectsGrid projects={projects} />
    </section>
  );
}
