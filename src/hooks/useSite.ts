import { useQuery } from "@tanstack/react-query";
import { fetchCategories, fetchProducts, fetchSettings } from "@/lib/catalog";

export function useSettings() {
  return useQuery({ queryKey: ["site_settings"], queryFn: fetchSettings, staleTime: 60_000 });
}

export function useCategories(includeInactive = false) {
  return useQuery({
    queryKey: ["categories", includeInactive],
    queryFn: () => fetchCategories(includeInactive),
    staleTime: 60_000,
  });
}

export function useProducts(includeInactive = false) {
  return useQuery({
    queryKey: ["products", includeInactive],
    queryFn: () => fetchProducts({ includeInactive }),
    staleTime: 30_000,
  });
}
