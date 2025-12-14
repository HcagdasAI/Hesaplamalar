import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import OtelDegerleme from "@/pages/otel-degerleme";
import AkaryakitIstasyonuDegerleme from "@/pages/akaryakit-istasyonu-degerleme";
import ArsaDegerleme from "@/pages/arsa-degerleme";
import MaliyetDegerleme from "@/pages/maliyet-degerleme";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/otel-degerleme" component={OtelDegerleme} />
      <Route path="/akaryakit-istasyonu-degerleme" component={AkaryakitIstasyonuDegerleme} />
      <Route path="/arsa-degerleme" component={ArsaDegerleme} />
      <Route path="/maliyet-degerleme" component={MaliyetDegerleme} />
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
