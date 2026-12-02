# EmpowEReal (RentaNova) — Santa Cruz de la Sierra

Plataforma B2B para agentes inmobiliarios de SCZ: búsqueda de propiedades, análisis de inversión (ROI tradicional / temporal / Airbnb), tendencias por zona, backtesting y publicaciones propias.

Migrada desde Replit (dic 2026).

## Estructura
- `src/` — frontend React + Vite + Tailwind (wouter, React Query, Recharts)
- `server/` — API Express (motor de análisis, backtesting, comparables)
  - `server/data/` — datos de mercado originales (Excel SantaCruz_Immobiliare 2024-2026), usados para el seed
  - `server/db/` — esquema Postgres (Drizzle)
- `api/index.ts` — entrada serverless para Vercel
- `lib/api-spec/openapi.yaml` — contrato de la API (hooks generados con `npm run codegen`)

## Base de datos
Postgres (Neon/Supabase/cualquiera) vía `DATABASE_URL`. Al primer arranque con una base vacía,
la API crea las tablas y carga los datos de mercado automáticamente.
Tablas de mercado editables: `zones`, `subzones`, `zone_developments`, `comparables`, `market_stats`.
Tablas de la app: `analyses`, `properties` (demo `source=seed` + publicaciones `source=manual`), `property_requests`.

## Desarrollo local
```
npm install
DATABASE_URL=postgres://... npm run dev   # API :8080 + web :5173
```
