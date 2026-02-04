import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useAnalysis(itemId: number) {
  return useQuery({
    queryKey: [api.analysis.get.path, itemId],
    queryFn: async () => {
      const url = buildUrl(api.analysis.get.path, { itemId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch analysis");
      return api.analysis.get.responses[200].parse(await res.json());
    },
    enabled: !!itemId,
  });
}
