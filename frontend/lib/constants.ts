import type { LucideIcon } from "lucide-react";
import {
  Database,
  GitBranch,
  CloudCog,
  Container,
  Workflow,
  BarChart3,
  Flame,
  FileCode2,
} from "lucide-react";

export type Technology = {
  name: string;
  level: string;
  icon: LucideIcon;
};

export const TECHNOLOGIES: Technology[] = [
  { name: "Python", level: "Avancado", icon: FileCode2 },
  { name: "SQL", level: "Avancado", icon: Database },
  { name: "dbt", level: "Intermediario", icon: Workflow },
  { name: "Apache Airflow", level: "Avancado", icon: CloudCog },
  { name: "Spark", level: "Intermediario", icon: Flame },
  { name: "BigQuery", level: "Avancado", icon: BarChart3 },
  { name: "Docker", level: "Avancado", icon: Container },
  { name: "Git", level: "Avancado", icon: GitBranch },
];

export type FeaturedProject = {
  slug: string;
  title: string;
  description: string;
  tags: string[];
};

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    slug: "pipeline-etl-airflow",
    title: "Pipeline ETL com Airflow",
    description:
      "Orquestracao diaria de extracao, transformacao e carga para consolidar dados de vendas.",
    tags: ["Python", "Airflow", "BigQuery"],
  },
  {
    slug: "analise-vendas-bigquery",
    title: "Analise de Vendas no BigQuery",
    description: "Modelo analitico e dashboards para acompanhamento de margem e conversao.",
    tags: ["SQL", "BigQuery", "dbt"],
  },
  {
    slug: "lakehouse-com-spark",
    title: "Lakehouse com Spark",
    description: "Pipeline incremental com foco em performance e governanca de dados.",
    tags: ["Spark", "Python", "Docker"],
  },
];
