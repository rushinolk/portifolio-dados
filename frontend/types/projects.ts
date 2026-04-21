export type ProjectFrontmatter = {
  title: string;
  descricao: string;
  tecnologias: string[];
  status: string;
  github: string;
  periodo: string;
  thumbnail?: string;
};

export type ProjectMeta = ProjectFrontmatter & {
  slug: string;
};
