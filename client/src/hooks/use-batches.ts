import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { CreateBatchRequest, UpdateBatchRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useBatches(itemId: number) {
  return useQuery({
    queryKey: [api.batches.list.path, itemId],
    queryFn: async () => {
      const url = buildUrl(api.batches.list.path, { itemId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch batches");
      return api.batches.list.responses[200].parse(await res.json());
    },
    enabled: !!itemId,
  });
}

export function useCreateBatch() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateBatchRequest) => {
      const payload = {
        ...data,
        quantity: Number(data.quantity),
        itemId: Number(data.itemId)
      };

      const validated = api.batches.create.input.parse(payload);
      const res = await fetch(api.batches.create.path, {
        method: api.batches.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to create batch");
      return api.batches.create.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.batches.list.path, data.itemId] });
      // Also invalidate item to update total stock if that's computed
      queryClient.invalidateQueries({ queryKey: [api.items.get.path, data.itemId] });
      queryClient.invalidateQueries({ queryKey: [api.items.list.path] }); 
      toast({ title: "Success", description: "Batch created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create batch", variant: "destructive" });
    }
  });
}

export function useUpdateBatch() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdateBatchRequest) => {
      const payload = { ...updates };
      if (payload.quantity !== undefined) payload.quantity = Number(payload.quantity);

      const validated = api.batches.update.input.parse(payload);
      const url = buildUrl(api.batches.update.path, { id });

      const res = await fetch(url, {
        method: api.batches.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to update batch");
      return api.batches.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.batches.list.path, data.itemId] });
      queryClient.invalidateQueries({ queryKey: [api.items.get.path, data.itemId] });
      queryClient.invalidateQueries({ queryKey: [api.items.list.path] });
      toast({ title: "Success", description: "Batch updated successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update batch", variant: "destructive" });
    }
  });
}
