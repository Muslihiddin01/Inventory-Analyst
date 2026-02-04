import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { useItems } from "@/hooks/use-items";
import { useAnalysis } from "@/hooks/use-analysis";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { BrainCircuit, TrendingUp, AlertOctagon, BarChart2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function Analysis() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialItemId = searchParams.get('itemId');

  const { data: items } = useItems();
  const [selectedItemId, setSelectedItemId] = useState<string | undefined>(initialItemId || undefined);

  // If initialItemId changes from outside (navigating from detail page), update state
  useEffect(() => {
    if (initialItemId) setSelectedItemId(initialItemId);
  }, [initialItemId]);

  const { data: analysis, isLoading, isError } = useAnalysis(Number(selectedItemId));

  return (
    <Layout>
      <div className="space-y-6">
        <div>
           <h2 className="text-3xl font-display font-bold tracking-tight">AI Analysis</h2>
           <p className="text-muted-foreground mt-1">Predictive insights and purchasing recommendations.</p>
        </div>

        <div className="max-w-md">
           <label className="text-sm font-medium mb-2 block">Select Item to Analyze</label>
           <Select value={selectedItemId} onValueChange={setSelectedItemId}>
             <SelectTrigger>
               <SelectValue placeholder="Choose an item..." />
             </SelectTrigger>
             <SelectContent>
               {items?.map(item => (
                 <SelectItem key={item.id} value={String(item.id)}>{item.name}</SelectItem>
               ))}
             </SelectContent>
           </Select>
        </div>

        {selectedItemId ? (
          isLoading ? (
             <div className="h-64 flex items-center justify-center border border-dashed rounded-2xl">
                <div className="flex flex-col items-center gap-3">
                   <BrainCircuit className="w-10 h-10 text-primary animate-pulse" />
                   <p className="text-muted-foreground">Generating analysis...</p>
                </div>
             </div>
          ) : isError ? (
             <div className="p-8 text-center text-destructive border border-destructive/20 bg-destructive/5 rounded-2xl">
               Failed to load analysis. Please try again.
             </div>
          ) : analysis ? (
             <div className="grid lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4">
                {/* Stats */}
                <Card className="lg:col-span-1 shadow-sm border-border">
                   <CardHeader>
                     <CardTitle className="text-lg">Metrics</CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-6">
                      <div>
                        <p className="text-sm text-muted-foreground">Current Stock</p>
                        <p className="text-2xl font-bold font-display">{analysis.currentStock} <span className="text-sm font-normal text-muted-foreground">{analysis.item.unit}</span></p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Monthly Avg. Consumption</p>
                        <p className="text-2xl font-bold font-display">{analysis.averageConsumption} <span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                      </div>
                      <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
                        <p className="text-sm font-medium text-primary flex items-center gap-2">
                           <TrendingUp className="w-4 h-4" /> Recommended Purchase
                        </p>
                        <p className="text-3xl font-bold font-display text-primary mt-1">
                          {analysis.recommendedPurchase} <span className="text-base font-normal">{analysis.item.unit}</span>
                        </p>
                      </div>
                      <div>
                         <p className="text-sm text-muted-foreground">Risk Level</p>
                         <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-sm font-medium">
                            <AlertOctagon className="w-4 h-4" />
                            {analysis.riskAssessment}
                         </div>
                      </div>
                   </CardContent>
                </Card>

                {/* AI Report */}
                <Card className="lg:col-span-2 shadow-sm border-border bg-gradient-to-br from-white to-slate-50 dark:from-slate-950 dark:to-slate-900">
                   <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-primary">
                        <BrainCircuit className="w-5 h-5" />
                        AI Insight Report
                      </CardTitle>
                   </CardHeader>
                   <CardContent>
                      <div className="prose prose-sm prose-blue max-w-none text-muted-foreground">
                         <ReactMarkdown>
                           {analysis.aiAnalysis}
                         </ReactMarkdown>
                      </div>
                   </CardContent>
                </Card>
             </div>
          ) : null
        ) : (
           <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-2xl bg-muted/10">
              <div className="text-center text-muted-foreground">
                 <BarChart2 className="w-10 h-10 mx-auto mb-3 opacity-50" />
                 <p>Select an item above to view purchasing recommendations.</p>
              </div>
           </div>
        )}
      </div>
    </Layout>
  );
}
