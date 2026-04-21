"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, GitCommit } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FEATURED_PROJECTS, TECHNOLOGIES } from "@/lib/constants";
import { fetchNovidades } from "@/lib/api";
import { Novidade } from "@/types/novidades";

function fromNow(dateString: string): string {
  const date = new Date(dateString).getTime();
  const now = Date.now();
  const diffMs = date - now;
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));

  const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  if (Math.abs(diffHours) < 24) return rtf.format(diffHours, "hour");

  const diffDays = Math.round(diffHours / 24);
  return rtf.format(diffDays, "day");
}

function Section({
  id,
  children,
  className,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

export default function Home() {
  const [novidades, setNovidades] = useState<Novidade[]>([]);
  const [loadingNovidades, setLoadingNovidades] = useState(true);
  const [errorNovidades, setErrorNovidades] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, []);

  useEffect(() => {
    async function loadNovidades() {
      try {
        setLoadingNovidades(true);
        setErrorNovidades(null);
        const response = await fetchNovidades(5, 0);
        setNovidades(response);
      } catch {
        setErrorNovidades("Nao foi possivel carregar as ultimas atualizacoes.");
      } finally {
        setLoadingNovidades(false);
      }
    }
    void loadNovidades();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    console.log({
      nome: formData.get("nome"),
      email: formData.get("email"),
      mensagem: formData.get("mensagem"),
    });
    event.currentTarget.reset();
  }

  return (
    <div className="space-y-16 pb-12">
      <Section id="sobre" className="scroll-mt-20 rounded-xl border border-border bg-surface p-6 transition-colors duration-300 hover:border-accent md:p-8">
        <div className="grid gap-8 md:grid-cols-[220px,1fr] md:items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mx-auto"
          >
            <Image
              src="/foto.jpg"
              alt="Foto de perfil"
              width={200}
              height={200}
              className="h-40 w-40 rounded-full border border-border object-cover md:h-48 md:w-48"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-4 text-center md:text-left"
          >
            <p className="font-mono text-sm text-muted">Engenheiro de Dados</p>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Arthur Ribeiro</h1>
            <p className="max-w-2xl text-sm text-muted md:text-base">
              Construo pipelines robustos, modelos analiticos e plataformas de dados escalaveis para
              transformar dados em decisao.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <a href="#projetos" className={buttonVariants({ className: "bg-accent text-foreground hover:bg-accent/90" })}>
                Ver Projetos
              </a>
              <a
                href="#contato"
                className={buttonVariants({
                  variant: "outline",
                  className: "border-border bg-transparent hover:bg-surface",
                })}
              >
                Contato
              </a>
            </div>
          </motion.div>
        </div>
      </Section>

      <Section id="novidades" className="scroll-mt-20 space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight">Ultimas atualizacoes</h2>
        <div className="space-y-3">
          {loadingNovidades
            ? Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={`skeleton-${index}`}
                  className="h-20 animate-pulse rounded-xl border border-border bg-surface"
                />
              ))
            : null}

          {!loadingNovidades && errorNovidades ? (
            <Card className="rounded-xl border border-border bg-surface">
              <CardContent className="py-6 text-sm text-muted">{errorNovidades}</CardContent>
            </Card>
          ) : null}

          {!loadingNovidades && !errorNovidades
            ? novidades.map((commit) => (
                <Card
                  key={commit.id}
                  className="rounded-xl border border-border bg-surface transition-colors duration-300 hover:border-accent"
                >
                  <CardContent className="flex items-start gap-3 py-4">
                    <GitCommit className="mt-0.5 h-4 w-4 text-accent" />
                    <div className="space-y-1">
                      <p className="text-sm">{commit.message}</p>
                      <p className="text-xs text-muted">
                        {commit.repo} • {fromNow(commit.timestamp)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            : null}
        </div>
        <Link
          href="/novidades"
          className={buttonVariants({ variant: "outline", className: "border-border bg-transparent hover:bg-surface" })}
        >
          Ver todas as novidades
        </Link>
      </Section>

      <Section id="projetos" className="scroll-mt-20 space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight">Projetos em Destaque</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {FEATURED_PROJECTS.map((project) => (
            <Link key={project.slug} href={`/projetos/${project.slug}`} className="group">
              <Card className="h-full rounded-xl border border-border bg-surface transition-all duration-300 group-hover:border-accent">
                <CardHeader>
                  <CardTitle className="text-base">{project.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted">{project.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="font-mono text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
        <Link
          href="/projetos"
          className={buttonVariants({ variant: "outline", className: "border-border bg-transparent hover:bg-surface" })}
        >
          Ver todos os projetos
        </Link>
      </Section>

      <Section id="tecnologias" className="scroll-mt-20 space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight">Tecnologias</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TECHNOLOGIES.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.1 }}
              >
                <Card className="h-full rounded-xl border border-border bg-surface transition-all duration-300 hover:border-accent">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Icon className="h-4 w-4 text-accent" />
                      {item.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-mono text-sm text-muted">{item.level}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </Section>

      <Section id="contato" className="scroll-mt-20 space-y-6 rounded-xl border border-border bg-surface p-6 transition-colors duration-300 hover:border-accent">
        <h2 className="text-2xl font-semibold tracking-tight">Contato</h2>
        <form className="grid gap-4 md:max-w-xl" onSubmit={handleSubmit}>
          <Input required name="nome" placeholder="Nome" />
          <Input required type="email" name="email" placeholder="Email" />
          <Textarea required name="mensagem" rows={5} placeholder="Mensagem" />
          <Button type="submit" className="w-fit bg-accent text-foreground hover:bg-accent/90">
            Enviar mensagem
          </Button>
        </form>
        <div className="flex items-center gap-4 text-sm text-muted">
          <Link
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
          >
            <GitCommit className="h-4 w-4" />
            GitHub
          </Link>
          <Link
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
          >
            <ExternalLink className="h-4 w-4" />
            LinkedIn
          </Link>
        </div>
      </Section>
    </div>
  );
}
