// Fetch mutator used by the Orval-generated React Query hooks.
export type CustomFetchOptions = RequestInit & {
  responseType?: "json" | "text" | "blob" | "auto";
};

export type ErrorType<T = unknown> = ApiError<T>;
export type BodyType<T> = T;
export type AuthTokenGetter = () => Promise<string | null> | string | null;

let _baseUrl: string | null = null;
let _authTokenGetter: AuthTokenGetter | null = null;

export function setBaseUrl(url: string | null): void {
  _baseUrl = url ? url.replace(/\/+$/, "") : null;
}

export function setAuthTokenGetter(getter: AuthTokenGetter | null): void {
  _authTokenGetter = getter;
}

/** Email of the logged-in agent (mock auth) — scopes analyses & listings server-side. */
export function currentUserId(): string | null {
  try {
    const raw = localStorage.getItem("rentscz_auth");
    return raw ? (JSON.parse(raw).email as string) ?? null : null;
  } catch {
    return null;
  }
}

export class ApiError<T = unknown> extends Error {
  readonly name = "ApiError";
  readonly status: number;
  readonly statusText: string;
  readonly data: T | null;
  readonly url: string;

  constructor(response: Response, data: T | null, url: string) {
    const msg =
      (data && typeof data === "object" && "error" in (data as object) && String((data as Record<string, unknown>).error)) ||
      (typeof data === "string" ? data.slice(0, 300) : "");
    super(`HTTP ${response.status} ${response.statusText}${msg ? `: ${msg}` : ""}`);
    Object.setPrototypeOf(this, new.target.prototype);
    this.status = response.status;
    this.statusText = response.statusText;
    this.data = data;
    this.url = response.url || url;
  }
}

async function readBody(response: Response, method: string): Promise<unknown> {
  if (method === "HEAD" || [204, 205, 304].includes(response.status)) return null;
  const text = await response.text();
  if (!text.trim()) return null;
  const type = response.headers.get("content-type") ?? "";
  if (type.includes("json") || /^\s*[[{]/.test(text)) {
    try { return JSON.parse(text.replace(/^﻿/, "")); } catch { return text; }
  }
  return text;
}

export async function customFetch<T = unknown>(input: RequestInfo | URL, options: CustomFetchOptions = {}): Promise<T> {
  const { responseType: _rt, headers: headersInit, ...init } = options;
  let url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
  if (_baseUrl && url.startsWith("/")) url = `${_baseUrl}${url}`;
  const method = (init.method ?? "GET").toUpperCase();

  const headers = new Headers(headersInit);
  if (typeof init.body === "string" && !headers.has("content-type")) headers.set("content-type", "application/json");
  const uid = currentUserId();
  if (uid && !headers.has("x-user-id")) headers.set("x-user-id", uid);
  if (_authTokenGetter && !headers.has("authorization")) {
    const token = await _authTokenGetter();
    if (token) headers.set("authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, { ...init, method, headers });
  const data = await readBody(response, method);
  if (!response.ok) throw new ApiError(response, data, url);
  return data as T;
}
