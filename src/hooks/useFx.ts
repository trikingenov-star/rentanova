import { useQuery } from "@tanstack/react-query";

export interface Fx {
  rate: number;
  date: string;
  source: "bcb" | "er-api" | "default";
  stale: boolean;
}

// Live USD→BOB rate served by /api/fx (BCB official, refreshed daily on the server).
export function useFx() {
  const { data } = useQuery<Fx>({
    queryKey: ["fx"],
    queryFn: () => fetch("/api/fx").then(r => r.json()),
    staleTime: 60 * 60_000,
  });
  const rate = data?.rate ?? 11.9; // only used for the first paint
  return { rate, fx: data, toBob: (usd: number) => Math.round(usd * rate) };
}
