import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import AnalysisForm from "@/pages/AnalysisForm";
import Results from "@/pages/Results";
import History from "@/pages/History";
import Report from "@/pages/Report";
import Backtesting from "@/pages/Backtesting";
import Pricing from "@/pages/Pricing";
import Tendencias from "@/pages/Tendencias";
import BuscarPropiedades from "@/pages/BuscarPropiedades";
import PropiedadDetalle from "@/pages/PropiedadDetalle";
import Publicar from "@/pages/Publicar";
import MisPublicaciones from "@/pages/MisPublicaciones";
import NuevaPropiedad from "@/pages/NuevaPropiedad";

function NotFound() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-2xl font-bold text-gray-900 mb-2">404</p>
        <p className="text-gray-500 mb-4">Página no encontrada</p>
        <a href={isAuthenticated ? "/dashboard" : "/"} className="text-blue-600 text-sm hover:underline">
          Volver al inicio
        </a>
      </div>
    </div>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  useEffect(() => {
    if (!isAuthenticated) navigate("/login");
  }, [isAuthenticated, navigate]);
  if (!isAuthenticated) return null;
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/dashboard">{() => <ProtectedRoute component={Dashboard} />}</Route>
      <Route path="/analizar">{() => <ProtectedRoute component={AnalysisForm} />}</Route>
      <Route path="/resultados/:id">{() => <ProtectedRoute component={Results} />}</Route>
      <Route path="/historial">{() => <ProtectedRoute component={History} />}</Route>
      <Route path="/reporte/:id">{() => <ProtectedRoute component={Report} />}</Route>
      <Route path="/backtesting">{() => <ProtectedRoute component={Backtesting} />}</Route>
      <Route path="/precios">{() => <ProtectedRoute component={Pricing} />}</Route>
      <Route path="/tendencias">{() => <ProtectedRoute component={Tendencias} />}</Route>
      <Route path="/propiedades">{() => <ProtectedRoute component={BuscarPropiedades} />}</Route>
      <Route path="/propiedades/:id">{() => <ProtectedRoute component={PropiedadDetalle} />}</Route>
      <Route path="/publicar">{() => <ProtectedRoute component={Publicar} />}</Route>
      <Route path="/mis-publicaciones">{() => <ProtectedRoute component={MisPublicaciones} />}</Route>
      <Route path="/nueva-propiedad">{() => <ProtectedRoute component={NuevaPropiedad} />}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
