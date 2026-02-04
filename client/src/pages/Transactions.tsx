import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useTransactions, useCreateTransaction } from "@/hooks/use-transactions";
import { useItems } from "@/hooks/use-items";
import { useBatches } from "@/hooks/use-batches";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ArrowRightLeft, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTransactionSchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Helper for batch selection in form
function BatchSelect({ itemId, value, onChange }: { itemId: number | null, value: string, onChange: (val: string) => void }) {
  const { data: batches } = useBatches(itemId || 0);
  
  if (!itemId) return <div className="text-sm text-muted-foreground p-2 border rounded-md bg-muted/50">Select item first</div>;
  if (!batches || batches.length === 0) return <div className="text-sm text-muted-foreground p-2 border rounded-md">No batches available</div>;

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue placeholder="Select Batch (Optional)" />
      </SelectTrigger>
      <SelectContent>
        {batches.map(b => (
          <SelectItem key={b.id} value={String(b.id)}>
            {b.lotNumber} (Qty: {b.quantity})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function CreateTransactionDialog() {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useCreateTransaction();
  const { data: items } = useItems();
  
  const formSchema = insertTransactionSchema.extend({
    quantity: z.coerce.number().min(1),
    itemId: z.coerce.number(),
    batchId: z.coerce.number().optional(),
    type: z.enum(["IN", "OUT", "ADJUSTMENT"])
  });
  
  const { control, register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "OUT",
      quantity: 1
    }
  });

  const selectedItemId = watch("itemId");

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
        <Button className="shadow-lg shadow-primary/20">
          <ArrowRightLeft className="w-4 h-4 mr-2" /> Log Transaction
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log Inventory Transaction</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid gap-2">
            <Label>Transaction Type</Label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IN">Stock IN (Receive)</SelectItem>
                    <SelectItem value="OUT">Stock OUT (Usage)</SelectItem>
                    <SelectItem value="ADJUSTMENT">Adjustment (Correction)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid gap-2">
            <Label>Item</Label>
            <Controller
              control={control}
              name="itemId"
              render={({ field }) => (
                <Select onValueChange={(val) => {
                  field.onChange(val);
                  setValue("batchId", undefined); // Reset batch when item changes
                }} value={String(field.value || "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Item" />
                  </SelectTrigger>
                  <SelectContent>
                    {items?.map(item => (
                      <SelectItem key={item.id} value={String(item.id)}>
                        {item.name} ({item.sku})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
             {errors.itemId && <p className="text-sm text-destructive">{errors.itemId.message}</p>}
          </div>

          <div className="grid gap-2">
            <Label>Batch (Optional)</Label>
            <Controller
              control={control}
              name="batchId"
              render={({ field }) => (
                 <BatchSelect 
                   itemId={selectedItemId} 
                   value={String(field.value || "")} 
                   onChange={field.onChange} 
                 />
              )}
            />
            <p className="text-xs text-muted-foreground">Select batch to track specific lot usage.</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="qty">Quantity</Label>
            <Input id="qty" type="number" {...register("quantity")} />
            {errors.quantity && <p className="text-sm text-destructive">{errors.quantity.message}</p>}
          </div>

          <div className="grid gap-2">
             <Label>Reason</Label>
             <Input {...register("reason")} placeholder="e.g. Daily usage, Purchase order..." />
          </div>

          <div className="pt-4 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Logging..." : "Log Transaction"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Transactions() {
  const { data: transactions, isLoading } = useTransactions();
  const [filterType, setFilterType] = useState<string>("ALL");

  const filteredTx = transactions?.filter(tx => 
    filterType === "ALL" ? true : tx.type === filterType
  );

  return (
    <Layout>
       <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Transactions</h2>
          <p className="text-muted-foreground mt-1">History of all stock movements.</p>
        </div>
        <CreateTransactionDialog />
      </div>

      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
         {['ALL', 'IN', 'OUT', 'ADJUSTMENT'].map(type => (
            <Button 
              key={type} 
              variant={filterType === type ? "default" : "outline"} 
              size="sm"
              onClick={() => setFilterType(type)}
              className="rounded-full"
            >
              {type === 'ALL' ? 'All Transactions' : type}
            </Button>
         ))}
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
             <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Batch Lot</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Reason</TableHead>
             </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
               <TableRow><TableCell colSpan={6} className="h-24 text-center">Loading...</TableCell></TableRow>
            ) : filteredTx?.length === 0 ? (
               <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">No transactions found</TableCell></TableRow>
            ) : (
               filteredTx?.map(tx => (
                 <TableRow key={tx.id}>
                    <TableCell>
                      <Badge variant="outline" className={
                          tx.type === 'IN' 
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                            : tx.type === 'OUT' 
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : "bg-orange-50 text-orange-700 border-orange-200"
                        }>
                          {tx.type === 'IN' ? <ArrowDownLeft className="w-3 h-3 mr-1" /> : <ArrowUpRight className="w-3 h-3 mr-1" />}
                          {tx.type}
                        </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{tx.itemName}</TableCell>
                    <TableCell className="font-mono text-xs">{tx.batchLot || '-'}</TableCell>
                    <TableCell>{tx.quantity}</TableCell>
                    <TableCell className="text-muted-foreground">{format(new Date(tx.date), "MMM d, h:mm a")}</TableCell>
                    <TableCell className="text-muted-foreground">{tx.reason}</TableCell>
                 </TableRow>
               ))
            )}
          </TableBody>
        </Table>
      </div>
    </Layout>
  );
}
