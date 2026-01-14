import { Switch, Route, Router, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { BottomTabNav } from "@/components/bottom-tab-nav";

function ScrollToTop() {
  const [location] = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}
import Home from "@/pages/home";
import MyList from "@/pages/my-list";
import Search from "@/pages/search";
import Translator from "@/pages/translator";
import Settings from "@/pages/settings";
import Spots from "@/pages/spots";
import SpotDetail from "@/pages/spot-detail";
import Places from "@/pages/places";
import PlaceDetail from "@/pages/place-detail";
import Checklist from "@/pages/checklist";
import Phrases from "@/pages/phrases";
import TravelTips from "@/pages/travel-tips";
import Premium from "@/pages/premium";
import Weather from "@/pages/weather";
import Currency from "@/pages/currency";
import Airport from "@/pages/airport";
import Emergency from "@/pages/emergency";
import Community from "@/pages/community";
import BusinessInquiry from "@/pages/business-inquiry";
import Itinerary from "@/pages/itinerary";
import Login from "@/pages/login";
import NotFound from "@/pages/not-found";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminUsers from "@/pages/admin/users";
import AdminBusinesses from "@/pages/admin/businesses";
import AdminExchanges from "@/pages/admin/exchanges";
import AdminContent from "@/pages/admin/content";
import AdminPayments from "@/pages/admin/payments";
import AdminExchangeRates from "@/pages/admin/exchange-rates";
import AdminAnalytics from "@/pages/admin/analytics";
import { AdminGuard } from "@/components/admin-guard";

function Routes() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/my-list" component={MyList} />
      <Route path="/search" component={Search} />
      <Route path="/translator" component={Translator} />
      <Route path="/settings" component={Settings} />
      <Route path="/spots" component={Spots} />
      <Route path="/spots/:id" component={SpotDetail} />
      <Route path="/places/:id" component={PlaceDetail} />
      <Route path="/places" component={Places} />
      <Route path="/checklist" component={Checklist} />
      <Route path="/phrases" component={Phrases} />
      <Route path="/travel-tips" component={TravelTips} />
      <Route path="/premium" component={Premium} />
      <Route path="/weather" component={Weather} />
      <Route path="/currency" component={Currency} />
      <Route path="/airport" component={Airport} />
      <Route path="/emergency" component={Emergency} />
      <Route path="/community" component={Community} />
      <Route path="/business-inquiry" component={BusinessInquiry} />
      <Route path="/itinerary" component={Itinerary} />
      <Route path="/login" component={Login} />
      <Route path="/admin">
        {() => (
          <AdminGuard>
            <AdminDashboard />
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/users">
        {() => (
          <AdminGuard>
            <AdminUsers />
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/businesses">
        {() => (
          <AdminGuard>
            <AdminBusinesses />
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/exchanges">
        {() => (
          <AdminGuard>
            <AdminExchanges />
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/content">
        {() => (
          <AdminGuard>
            <AdminContent />
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/payments">
        {() => (
          <AdminGuard>
            <AdminPayments />
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/exchange-rates">
        {() => (
          <AdminGuard>
            <AdminExchangeRates />
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/analytics">
        {() => (
          <AdminGuard>
            <AdminAnalytics />
          </AdminGuard>
        )}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const [location] = useLocation();
  const isAdminPage = location.startsWith('/admin');
  
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A]">
      <ScrollToTop />
      <Routes />
      {!isAdminPage && <BottomTabNav />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Router>
            <AppContent />
          </Router>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
