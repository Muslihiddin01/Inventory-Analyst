import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useItems, useCreateItem } from "@/hooks/use-items";
import { Link } from "wouter";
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
import { Plus, Search, AlertCircle, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertItemSchema } from "@shared/schema";
import { z } from "zod";

// --- Components ---

function CreateItemDialog() {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useCreateItem();
  
  const formSchema = insertItemSchema.extend({
    minimumStock: z.coerce.number().min(0),
  });
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      minimumStock: 0,
      description: "",
      unit: "pcs"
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
        <Button className="shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4 mr-2" /> Add Item
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Item</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Item Name</Label>
            <Input id="name" {...register("name")} placeholder="e.g. Surgical Masks" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="sku">SKU</Label>
            <Input id="sku" {...register("sku")} placeholder="e.g. MSK-001" />
            {errors.sku && <p className="text-sm text-destructive">{errors.sku.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
               <Label htmlFor="unit">Unit</Label>
               <Input id="unit" {...register("unit")} placeholder="box, pcs" />
               {errors.unit && <p className="text-sm text-destructive">{errors.unit.message}</p>}
            </div>
            <div className="grid gap-2">
               <Label htmlFor="minStock">Min. Stock</Label>
               <Input id="minStock" type="number" {...register("minimumStock")} />
               {errors.minimumStock && <p className="text-sm text-destructive">{errors.minimumStock.message}</p>}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="desc">Description</Label>
            <Input id="desc" {...register("description")} />
          </div>

          <div className="pt-4 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Item"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Inventory() {
  const { data: items, isLoading } = useItems();
  const [search, setSearch] = useState("");

  const filteredItems = items?.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    item.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Inventory</h2>
          <p className="text-muted-foreground mt-1">Manage your medical supplies and track stock levels.</p>
        </div>
        <CreateItemDialog />
      </div>

      <div className="flex items-center gap-2 bg-card p-1 rounded-xl border border-border w-full max-w-sm">
        <Search className="w-4 h-4 text-muted-foreground ml-3" />
        <Input 
          className="border-0 focus-visible:ring-0 bg-transparent h-9" 
          placeholder="Search items by name or SKU..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead>SKU</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Total Stock</TableHead>
                <TableHead>Min. Level</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">Loading inventory...</TableCell>
                </TableRow>
              ) : filteredItems?.length === 0 ? (
                <TableRow>
                   <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                     <div className="flex flex-col items-center gap-2">
                       <Package className="w-8 h-8 opacity-20" />
                       <p>No items found</p>
                     </div>
                   </TableCell>
                </TableRow>
              ) : (
                filteredItems?.map((item) => {
                  const isLow = item.totalStock <= item.minimumStock;
                  return (
                    <TableRow key={item.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="font-mono text-xs text-muted-foreground">{item.sku}</TableCell>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>
                        <span className="font-semibold">{item.totalStock}</span> <span className="text-muted-foreground text-xs">{item.unit}</span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{item.minimumStock}</TableCell>
                      <TableCell>
                        {isLow ? (
                          <Badge variant="destructive" className="gap-1 pl-1.5">
                            <AlertCircle className="w-3 h-3" /> Low Stock
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200">
                            Adequate
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/inventory/${item.id}`}>View Details</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}
