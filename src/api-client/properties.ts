import { useQuery } from "@tanstack/react-query";
import type { UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import { customFetch } from "./custom-fetch";
import type { ErrorType } from "./custom-fetch";

// Mirror of SeedProperty in server/data/properties.ts
export interface SeedProperty {
  id: number;
  title: string;
  operationType: "venta" | "alquiler_tradicional" | "alquiler_temporal" | "airbnb";
  propertyType: "departamento" | "casa" | "penthouse" | "estudio" | "terreno" | "oficina" | "local_comercial";
  zone: string;
  subzone?: string;
  addressText: string;
  bedrooms?: number;
  bathrooms?: number;
  garages: number;
  sqmBuilt?: number;
  sqmLand?: number;
  furnished: boolean;
  priceSaleUsd?: number;
  rentMonthlyUsd?: number;
  rentMonthlyBob?: number;
  nightlyRateUsd?: number;
  floor?: number;
  ageYears?: number;
  condition?: string;
  amenities: string[];
  description: string;
  agentName: string;
  agentPhone: string;
  status: string;
  verified: boolean;
  images?: string[];
}

export interface PropertiesListResponse {
  total: number;
  offset: number;
  limit: number;
  properties: SeedProperty[];
}

export interface GetPropertiesParams {
  operationType?: string;
  propertyType?: string;
  zone?: string;
  subzone?: string;
  bedroomsMin?: number;
  sqmMin?: number;
  sqmMax?: number;
  priceMin?: number;
  priceMax?: number;
  furnished?: boolean;
  garagesMin?: number;
  search?: string;
  limit?: number;
  offset?: number;
}

export const getPropertiesUrl = (params?: GetPropertiesParams) => {
  const qs = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
  }
  const q = qs.toString();
  return `/api/properties${q ? `?${q}` : ""}`;
};

export const getProperties = (params?: GetPropertiesParams, options?: RequestInit) =>
  customFetch<PropertiesListResponse>(getPropertiesUrl(params), { ...options, method: "GET" });

export const getPropertyById = (id: number, options?: RequestInit) =>
  customFetch<SeedProperty>(`/api/properties/${id}`, { ...options, method: "GET" });

export const getPropertiesQueryKey = (params?: GetPropertiesParams) => ["/api/properties", params] as const;

export const useGetProperties = <TData = PropertiesListResponse, TError = ErrorType<unknown>>(
  params?: GetPropertiesParams,
  options?: { query?: Partial<UseQueryOptions<PropertiesListResponse, TError, TData>> },
): UseQueryResult<TData, TError> => {
  const { query: queryOptions } = options ?? {};
  return useQuery({
    queryKey: queryOptions?.queryKey ?? getPropertiesQueryKey(params),
    queryFn: ({ signal }) => getProperties(params, { signal }),
    ...queryOptions,
  });
};

export const getPropertyByIdQueryKey = (id: number) => [`/api/properties/${id}`] as const;

export const useGetPropertyById = <TData = SeedProperty, TError = ErrorType<unknown>>(
  id: number,
  options?: { query?: Partial<UseQueryOptions<SeedProperty, TError, TData>> },
): UseQueryResult<TData, TError> => {
  const { query: queryOptions } = options ?? {};
  return useQuery({
    queryKey: queryOptions?.queryKey ?? getPropertyByIdQueryKey(id),
    queryFn: ({ signal }) => getPropertyById(id, { signal }),
    enabled: !!id,
    ...queryOptions,
  });
};
