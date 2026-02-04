import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";

import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Inventory from "@/pages/Inventory";
import ItemDetail from "@/pages/ItemDetail";
import Transactions from "@/pages/Transactions";
import Analysis from "@/pages/Analysis";

// Protected Route wrapper
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      // Redirect to login handled by useAuth or manually here if needed
      // But typically we let the auth hook handle state or redirect on 401
      // For UX, if not logged in on a protected route, usually we redirect to landing or login
    }
  }, [user, isLoading]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-primary">Loading...</div>;
  
  if (!user) {
     // If not authenticated, show landing page or redirect
     return <Landing />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public Landing */}
      <Route path="/" component={() => {
        const { user, isLoading } = useAuth();
        if (isLoading) return null;
        return user ? <Dashboard /> : <Landing />;
      }} />
      
      {/* Protected Routes */}
      <Route path="/inventory" component={() => <ProtectedRoute component={Inventory} />} />
      <Route path="/inventory/:id" component={() => <ProtectedRoute component={ItemDetail} />} />
      <Route path="/transactions" component={() => <ProtectedRoute component={Transactions} />} />
      <Route path="/analysis" component={() => <ProtectedRoute component={Analysis} />} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
