import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "./components/layout";
import { CityProvider } from "@/lib/city-context";
import { CityPicker } from "@/components/city-picker";
import NotFound from "@/pages/not-found";
import Home from "./pages/home";
import Jobs from "./pages/jobs";
import JobDetail from "./pages/job-detail";
import PostJob from "./pages/post-job";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/jobs" component={Jobs} />
        <Route path="/jobs/:id" component={JobDetail} />
        <Route path="/post" component={PostJob} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CityProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <CityPicker />
          <Toaster />
        </CityProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
