import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth-context";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Admin from "@/pages/admin";
import Studio from "@/pages/studio";
import StudioLibrary from "@/pages/studio-library";
import StudioResult from "@/pages/studio-result";
import ReferrerLanding from "@/pages/referrer-landing";
import Install from "@/pages/install";
import ProtectedRoute from "@/components/protected-route";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard">
        <ProtectedRoute roles={["referrer", "admin"]}>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/admin">
        <ProtectedRoute roles={["admin"]}>
          <Admin />
        </ProtectedRoute>
      </Route>
      <Route path="/studio/library">
        <ProtectedRoute>
          <StudioLibrary />
        </ProtectedRoute>
      </Route>
      <Route path="/studio/result/:id">
        {(params) => (
          <ProtectedRoute>
            <StudioResult id={params.id} />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/studio">
        <ProtectedRoute>
          <Studio />
        </ProtectedRoute>
      </Route>
      <Route path="/r/:code">
        {(params) => <ReferrerLanding code={params.code} />}
      </Route>
      <Route path="/install" component={Install} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
