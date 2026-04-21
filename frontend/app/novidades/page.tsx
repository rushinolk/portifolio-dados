"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ExternalLink, GitCommit } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fetchNovidades } from "@/lib/api";
import type { Novidade } from "@/types/novidades";

const PAGE_SIZE = 20;

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(date);
}

export default function NovidadesPage() {
  const [items, setItems] = useState<Novidade[]>([]);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  async function loadInitial() {
    try {
      setLoading(true);
      setError(null);
      const firstPage = await fetchNovidades(PAGE_SIZE, 0);
      setItems(firstPage);
      setOffset(firstPage.length);
      setHasMore(firstPage.length === PAGE_SIZE);
    } catch {
      setError("Nao foi possivel carregar as novidades no momento.");
    } finally {
      setLoading(false);
    }
  }

  async function loadMore() {
    try {
      setLoadingMore(true);
      setError(null);
      const nextPage = await fetchNovidades(PAGE_SIZE, offset);
      setItems((current) => [...current, ...nextPage]);
      setOffset((current) => current + nextPage.length);
      setHasMore(nextPage.length === PAGE_SIZE);
    } catch {
      setError("Falha ao carregar mais atualizacoes.");
    } finally {
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    void loadInitial();
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Novidades</h1>
        <p className="mt-2 text-sm text-muted">Timeline com os commits mais recentes dos repositórios monitorados.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={`loading-${index}`} className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
          ))}
        </div>
      ) : null}

      {!loading && error ? (
        <Card className="rounded-xl border border-border bg-surface">
          <CardContent className="py-6">
            <p className="text-sm text-muted">{error}</p>
            <Button variant="outline" className="mt-4 border-border bg-transparent" onClick={loadInitial}>
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!loading && !error && items.length === 0 ? (
        <Card className="rounded-xl border border-border bg-surface">
          <CardContent className="py-8 text-sm text-muted">Nenhuma atualizacao ainda</CardContent>
        </Card>
      ) : null}

      {!loading && !error && items.length > 0 ? (
        <div className="relative pl-6">
          <div className="absolute bottom-0 left-[11px] top-0 w-px bg-border" />
          <div className="space-y-4">
            {items.map((item) => (
              <article key={item.id} className="relative">
                <span className="absolute -left-6 top-5 h-3 w-3 rounded-full border border-accent bg-background" />
                <Card className="rounded-xl border border-border bg-surface transition-colors duration-300 hover:border-accent">
                  <CardContent className="space-y-3 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="inline-flex items-center gap-2">
                        <GitCommit className="h-4 w-4 text-accent" />
                        <Badge variant="secondary" className="font-mono text-xs">
                          {item.repo}
                        </Badge>
                      </div>
                      <time className="text-xs text-muted">{formatDate(item.timestamp)}</time>
                    </div>
                    <p className="text-sm">{item.message}</p>
                    <Link
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-accent transition-opacity hover:opacity-80"
                    >
                      Ver commit
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </CardContent>
                </Card>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {!loading && !error && hasMore && items.length > 0 ? (
        <Button
          variant="outline"
          className="border-border bg-transparent hover:bg-surface"
          onClick={loadMore}
          disabled={loadingMore}
        >
          {loadingMore ? "Carregando..." : "Carregar mais"}
        </Button>
      ) : null}
    </section>
  );
}
