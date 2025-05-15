import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Services from "@/pages/Services";
import Vehicles from "@/pages/Vehicles";
import ServiceHistory from "@/pages/ServiceHistory";
import FastagPayments from "@/pages/FastagPayments";
import Profile from "@/pages/Profile";
import HelpCenter from "@/pages/HelpCenter";
import MechanicDashboard from "@/pages/MechanicDashboard";
import ServiceDetails from "@/pages/ServiceDetails";
import MechanicMatching from "@/pages/MechanicMatching";
import { useAuth } from "@/context/AuthContext";
import { AuthProvider } from "@/context/AuthContext";
import { useEffect } from "react";
import { useLocation } from "wouter";

function Router() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !location.includes('/login') && !location.includes('/register')) {
      setLocation('/login');
    }
  }, [isAuthenticated, isLoading, location, setLocation]);
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Auth Routes */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Protected Routes */}
      <Route path="/">
        {isAuthenticated ? (
          user?.role === "mechanic" ? <MechanicDashboard /> : <Dashboard />
        ) : <Login />}
      </Route>
      <Route path="/services">
        {isAuthenticated ? <Services /> : <Login />}
      </Route>
      <Route path="/services/:id">
        {(params) => (isAuthenticated ? <ServiceDetails id={params.id} /> : <Login />)}
      </Route>
      <Route path="/mechanic-matching/:serviceRequestId">
        {(params) => (isAuthenticated ? <MechanicMatching /> : <Login />)}
      </Route>
      <Route path="/vehicles">
        {isAuthenticated ? <Vehicles /> : <Login />}
      </Route>
      <Route path="/service-history">
        {isAuthenticated ? <ServiceHistory /> : <Login />}
      </Route>
      <Route path="/fastag-payments">
        {isAuthenticated ? <FastagPayments /> : <Login />}
      </Route>
      <Route path="/profile">
        {isAuthenticated ? <Profile /> : <Login />}
      </Route>
      <Route path="/help-center">
        {isAuthenticated ? <HelpCenter /> : <Login />}
      </Route>
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
