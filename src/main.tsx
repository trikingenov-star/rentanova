import { createRoot } from "react-dom/client";
import App from "./App";
import { currentUserId } from "./api-client/custom-fetch";
import "./index.css";

// Attach the logged-in agent's id to every same-origin /api call (pages that use
// plain fetch included), so analyses and listings stay scoped per agent.
const nativeFetch = window.fetch.bind(window);
window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const sameOriginApi = url.startsWith("/api/") || url.startsWith(`${window.location.origin}/api/`);
  const uid = currentUserId();
  if (sameOriginApi && uid) {
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    if (!headers.has("x-user-id")) headers.set("x-user-id", uid);
    return nativeFetch(input, { ...init, headers });
  }
  return nativeFetch(input, init);
};

createRoot(document.getElementById("root")!).render(<App />);
