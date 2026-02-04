import { useItems } from "@/hooks/use-items";
import { useTransactions } from "@/hooks/use-transactions";
import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/ui/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, AlertTriangle, AlertCircle, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: items, isLoading: itemsLoading } = useItems();
  const { data: transactions, isLoading: txLoading } = useTransactions();

  if (itemsLoading || txLoading) {
    return (
      <Layout>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </Layout>
    );
  }

  // Calculate stats
  const totalItems = items?.length || 0;
  const lowStockItems = items?.filter(i => i.totalStock <= i.minimumStock).length || 0;
  // Note: Expiring soon logic would ideally check batches, simplified here or needs batch query
  // For dashboard speed, let's stick to item-level stats derived from main list 
  // (assuming backend adds some aggregated flags or we just show what we have)
  
  const recentTransactions = transactions?.slice(0, 5) || [];

  return (
    <Layout>
      <div className="flex flex-col gap-8">
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight text-foreground">Overview</h2>
          <p className="text-muted-foreground mt-1">Welcome back. Here's what's happening with your inventory.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Total Items"
            value={totalItems}
            icon={<Package className="w-5 h-5" />}
            description="Active inventory items"
          />
          <StatCard
            title="Low Stock Alerts"
            value={lowStockItems}
            icon={<AlertTriangle className="w-5 h-5" />}
            trend={lowStockItems > 0 ? "Action Needed" : "Healthy"}
            trendUp={lowStockItems === 0}
            className={lowStockItems > 0 ? "border-amber-200 bg-amber-50/50 dark:bg-amber-900/10" : ""}
            description="Items below minimum level"
          />
          <StatCard
            title="Recent Activity"
            value={recentTransactions.length}
            icon={<Activity className="w-5 h-5" />}
            description="Transactions this period"
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Transactions Card */}
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden col-span-2">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h3 className="font-display font-semibold text-lg">Recent Transactions</h3>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Type</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        No transactions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentTransactions.map((tx) => (
                      <TableRow key={tx.id} className="hover:bg-muted/50">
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
                        <TableCell>{tx.quantity}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(tx.date), "MMM d, h:mm a")}
                        </TableCell>
                        <TableCell className="capitalize text-muted-foreground">{tx.reason || '-'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
