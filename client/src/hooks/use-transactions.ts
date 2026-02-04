import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { CreateTransactionRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useTransactions(filters?: { itemId?: string, type?: 'IN' | 'OUT' | 'ADJUSTMENT' }) {
  // Construct query key that includes filters to ensure refetch on filter change
  const queryKey = [api.transactions.list.path, filters?.itemId, filters?.type].filter(Boolean);
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Build query string manually since buildUrl is for path params
      let url = api.transactions.list.path;
      const params = new URLSearchParams();
      if (filters?.itemId) params.append('itemId', filters.itemId);
      if (filters?.type) params.append('type', filters.type);
      if (params.toString()) url += `?${params.toString()}`;

      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return api.transactions.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateTransactionRequest) => {
      const payload = {
        ...data,
        quantity: Number(data.quantity),
        itemId: Number(data.itemId),
        batchId: data.batchId ? Number(data.batchId) : undefined
      };

      const validated = api.transactions.create.input.parse(payload);
      const res = await fetch(api.transactions.create.path, {
        method: api.transactions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to create transaction");
      return api.transactions.create.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.transactions.list.path] });
      // Invalidate relevant item and batches to refresh stock counts
      queryClient.invalidateQueries({ queryKey: [api.items.get.path, data.itemId] });
      queryClient.invalidateQueries({ queryKey: [api.items.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.batches.list.path, data.itemId] });
      
      toast({ title: "Success", description: "Transaction logged successfully" });
    },
    onError: (err) => {
      toast({ 
        title: "Error", 
        description: err instanceof Error ? err.message : "Failed to log transaction", 
        variant: "destructive" 
      });
    }
  });
}
