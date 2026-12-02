import type { Request } from "express";

// Lightweight per-agent separation: the frontend sends the logged-in agent's
// email in `x-user-id`. Analyses and "Mis Publicaciones" are scoped to it so
// several agents (or teammates) can share the same deployment.
export function getUserId(req: Request): string {
  const raw = req.header("x-user-id");
  const v = (raw ?? "").trim().toLowerCase();
  return v && v.length <= 200 ? v : "demo";
}
