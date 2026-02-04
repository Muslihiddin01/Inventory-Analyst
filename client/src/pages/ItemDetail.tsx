import { useState } from "react";
import { useRoute, Link } from "wouter";
import { Layout } from "@/components/Layout";
import { useItem } from "@/hooks/use-items";
import { useBatches, useCreateBatch } from "@/hooks/use-batches";
import { useAnalysis } from "@/hooks/use-analysis";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus, Calendar, AlertTriangle, FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBatchSchema } from "@shared/schema";
import { z } from "zod";
import { format, isPast, addMonths, isBefore } from "date-fns";
import { Badge } from "@/components/ui/badge";

function AddBatchDialog({ itemId }: { itemId: number }) {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useCreateBatch();
  
  const formSchema = insertBatchSchema.extend({
    quantity: z.coerce.number().min(1),
    itemId: z.coerce.number(),
    expirationDate: z.string(), // Input type date returns string
  });
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      itemId,
      quantity: 0,
      lotNumber: "",
    }
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    mutate(data, {
      onSuccess: () => {
        setOpen(false);
        reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Plus className="w-4 h-4 mr-2" /> Add Batch
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Inventory Batch</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <input type="hidden" {...register("itemId")} value={itemId} />
          
          <div className="grid gap-2">
            <Label htmlFor="lot">Lot Number</Label>
            <Input id="lot" {...register("lotNumber")} placeholder="LOT-2024-X" />
            {errors.lotNumber && <p className="text-sm text-destructive">{errors.lotNumber.message}</p>}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="qty">Quantity</Label>
              <Input id="qty" type="number" {...register("quantity")} />
              {errors.quantity && <p className="text-sm text-destructive">{errors.quantity.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="exp">Expiration Date</Label>
              <Input id="exp" type="date" {...register("expirationDate")} />
              {errors.expirationDate && <p className="text-sm text-destructive">{errors.expirationDate.message}</p>}
            </div>
          </div>
          
          <div className="pt-4 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Adding..." : "Add Batch"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ItemDetail() {
  const [, params] = useRoute("/inventory/:id");
  const id = Number(params?.id);
  
  const { data: item, isLoading: itemLoading } = useItem(id);
  const { data: batches, isLoading: batchesLoading } = useBatches(id);
  // Analysis preview
  const { data: analysis } = useAnalysis(id);

  if (itemLoading || batchesLoading) {
    return (
      <Layout>
        <Skeleton className="h-10 w-32 mb-6" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </Layout>
    );
  }

  if (!item) return <Layout>Item not found</Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/inventory">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-display font-bold">{item.name}</h2>
              <Badge variant="outline" className="font-mono">{item.sku}</Badge>
            </div>
          </div>
          <Button asChild variant="default" className="shadow-lg shadow-primary/20">
             <Link href={`/analysis?itemId=${item.id}`}>
               <FileText className="w-4 h-4 mr-2" /> View Analysis
             </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
             <h3 className="text-sm font-medium text-muted-foreground">Total Stock</h3>
             <p className="text-3xl font-bold font-display mt-2">{item.totalStock} <span className="text-base font-normal text-muted-foreground">{item.unit}</span></p>
          </div>
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
             <h3 className="text-sm font-medium text-muted-foreground">Minimum Level</h3>
             <p className="text-3xl font-bold font-display mt-2">{item.minimumStock} <span className="text-base font-normal text-muted-foreground">{item.unit}</span></p>
          </div>
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
             <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
             <div className="mt-2">
               {item.totalStock <= item.minimumStock ? (
                 <Badge variant="destructive">Low Stock</Badge>
               ) : (
                 <Badge variant="secondary" className="bg-emerald-50 text-emerald-700">Healthy</Badge>
               )}
             </div>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border flex items-center justify-between bg-muted/20">
            <h3 className="font-display font-semibold text-lg">Batch History</h3>
            <AddBatchDialog itemId={item.id} />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lot Number</TableHead>
                <TableHead>Expiration Date</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Added</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {batches?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No batches found</TableCell>
                </TableRow>
              ) : (
                batches?.map((batch) => {
                  const expDate = new Date(batch.expirationDate);
                  const expired = isPast(expDate);
                  const expiringSoon = isBefore(expDate, addMonths(new Date(), 6));
                  
                  return (
                    <TableRow key={batch.id}>
                      <TableCell className="font-mono">{batch.lotNumber}</TableCell>
                      <TableCell>{format(expDate, "MMM d, yyyy")}</TableCell>
                      <TableCell>{batch.quantity}</TableCell>
                      <TableCell>
                        {expired ? (
                          <Badge variant="destructive">Expired</Badge>
                        ) : expiringSoon ? (
                          <Badge variant="outline" className="border-amber-400 text-amber-600 bg-amber-50">Expiring Soon</Badge>
                        ) : (
                          <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">Valid</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {batch.createdAt && format(new Date(batch.createdAt), "MMM d, yyyy")}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}
