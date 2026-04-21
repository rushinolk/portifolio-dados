import fs from "node:fs/promises";
import path from "node:path";

import matter from "gray-matter";
import { compileMDX } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";

import type { ProjectFrontmatter, ProjectMeta } from "@/types/projects";

const projectsDir = path.join(process.cwd(), "content", "projetos");

function isProjectFrontmatter(value: unknown): value is ProjectFrontmatter {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.title === "string" &&
    typeof v.descricao === "string" &&
    Array.isArray(v.tecnologias) &&
    v.tecnologias.every((item) => typeof item === "string") &&
    typeof v.status === "string" &&
    typeof v.github === "string" &&
    typeof v.periodo === "string"
  );
}

export async function getAllProjectsMeta(): Promise<ProjectMeta[]> {
  const files = await fs.readdir(projectsDir);
  const mdxFiles = files.filter((file) => file.endsWith(".mdx"));

  const projects = await Promise.all(
    mdxFiles.map(async (fileName) => {
      const slug = fileName.replace(".mdx", "");
      const filePath = path.join(projectsDir, fileName);
      const source = await fs.readFile(filePath, "utf8");
      const parsed = matter(source);

      if (!isProjectFrontmatter(parsed.data)) {
        throw new Error(`Frontmatter invalido em ${fileName}`);
      }

      return {
        slug,
        ...parsed.data,
      };
    }),
  );

  return projects.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
}

export async function getProjectBySlug(slug: string) {
  const filePath = path.join(projectsDir, `${slug}.mdx`);

  try {
    const source = await fs.readFile(filePath, "utf8");
    const { content, frontmatter } = await compileMDX<ProjectFrontmatter>({
      source,
      options: { parseFrontmatter: true },
    });

    if (!isProjectFrontmatter(frontmatter)) {
      throw new Error(`Frontmatter invalido em ${slug}.mdx`);
    }

    return {
      frontmatter,
      content,
      slug,
    };
  } catch {
    notFound();
  }
}
