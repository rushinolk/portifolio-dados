import { Novidade } from "@/types/novidades";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function fetchNovidades(limit = 10, offset = 0): Promise<Novidade[]> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const searchParams = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  const response = await fetch(`${API_URL}/novidades?${searchParams.toString()}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Falha ao buscar novidades.");
  }

  const data = (await response.json()) as Novidade[];
  return data;
}
