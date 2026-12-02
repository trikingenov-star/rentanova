import { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { data: health } = useQuery<{ database: boolean }>({
    queryKey: ["healthz"],
    queryFn: () => fetch("/api/healthz").then(r => r.json()),
    staleTime: 5 * 60_000,
  });
  return (
    <div className="flex h-screen bg-gray-50">
      <div className="hidden md:flex">
        <Sidebar />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="md:hidden">
          <Navbar />
        </div>
        <main className="flex-1 overflow-y-auto">
          <div className="md:hidden h-16" />
          {health && !health.database && (
            <div className="bg-amber-50 border-b border-amber-200 text-amber-800 text-xs px-4 py-2">
              Base de datos no conectada: puedes explorar propiedades y zonas, pero los análisis y publicaciones no se guardarán.
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
