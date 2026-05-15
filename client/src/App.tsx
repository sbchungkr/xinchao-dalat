import { Switch, Route, Router, useLocation } from "wouter";
import { useEffect, lazy, Suspense } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { AdminGuard } from "@/components/admin-guard";
import { PremiumMemberGate } from "@/components/premium-member-gate";
import { PasswordChangeModal } from "@/components/password-change-modal";
import { ReservationAlertPopup } from "@/components/reservation-alert-popup";
import { TourPageBanner } from "@/components/tour-page-banner";

function ScrollToTop() {
  const [location] = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}

function PageTracker() {
  const [location] = useLocation();

  useEffect(() => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', { page_path: location });
    }

    let sid = localStorage.getItem('_xsid');
    if (!sid) {
      sid = crypto.randomUUID();
      localStorage.setItem('_xsid', sid);
    }

    let referrer = '';
    let utmSource = '';
    let utmMedium = '';
    let utmCampaign = '';
    if (!sessionStorage.getItem('_ref_captured')) {
      referrer = document.referrer || '';
      const params = new URLSearchParams(window.location.search);
      utmSource = params.get('utm_source') || '';
      utmMedium = params.get('utm_medium') || '';
      utmCampaign = params.get('utm_campaign') || '';
      sessionStorage.setItem('_ref_captured', '1');
      if (referrer) sessionStorage.setItem('_referrer', referrer);
      if (utmSource) sessionStorage.setItem('_utm_source', utmSource);
    } else {
      referrer = sessionStorage.getItem('_referrer') || '';
      utmSource = sessionStorage.getItem('_utm_source') || '';
    }

    const body: Record<string, string> = { path: location, sid };
    if (referrer) body.referrer = referrer;
    if (utmSource) body.utmSource = utmSource;
    if (utmMedium) body.utmMedium = utmMedium;
    if (utmCampaign) body.utmCampaign = utmCampaign;

    fetch('/api/analytics/pageview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    }).catch(() => {});
  }, [location]);

  return null;
}

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#1A1A1A]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">로딩 중...</p>
      </div>
    </div>
  );
}

const Home = lazy(() => import("@/pages/home"));
const MyList = lazy(() => import("@/pages/my-list"));
const Search = lazy(() => import("@/pages/search"));
const Translator = lazy(() => import("@/pages/translator"));
const Settings = lazy(() => import("@/pages/settings"));
const Spots = lazy(() => import("@/pages/spots"));
const SpotDetail = lazy(() => import("@/pages/spot-detail"));
const Places = lazy(() => import("@/pages/places"));
const PlaceDetail = lazy(() => import("@/pages/place-detail"));
const Checklist = lazy(() => import("@/pages/checklist"));
const Phrases = lazy(() => import("@/pages/phrases"));
const TravelTips = lazy(() => import("@/pages/travel-tips"));
const Premium = lazy(() => import("@/pages/premium"));
const PremiumGuideDetail = lazy(() => import("@/pages/premium-guide-detail"));
const Weather = lazy(() => import("@/pages/weather"));
const Currency = lazy(() => import("@/pages/currency"));
const Airport = lazy(() => import("@/pages/airport"));
const Emergency = lazy(() => import("@/pages/emergency"));
const Community = lazy(() => import("@/pages/community"));
const CommunityBoard = lazy(() => import("@/pages/community-board"));
const CommunityPostDetail = lazy(() => import("@/pages/community-post-detail"));
const CommunityWrite = lazy(() => import("@/pages/community-write"));
const BusinessInquiry = lazy(() => import("@/pages/business-inquiry"));
const Itinerary = lazy(() => import("@/pages/itinerary"));
const CommunicationCards = lazy(() => import("@/pages/communication-cards"));
const Login = lazy(() => import("@/pages/login"));
const ResetPassword = lazy(() => import("@/pages/reset-password"));
const Terms = lazy(() => import("@/pages/terms"));
const Privacy = lazy(() => import("@/pages/privacy"));
const MyBusiness = lazy(() => import("@/pages/my-business"));
const BusinessDashboard = lazy(() => import("@/pages/business-dashboard"));
const BusinessDetail = lazy(() => import("@/pages/business-detail"));
const MyReservations = lazy(() => import("@/pages/my-reservations"));
const BusinessReservations = lazy(() => import("@/pages/business-reservations"));
const PartnerReservations = lazy(() => import("@/pages/partner-reservations"));
const PartnerAffiliatesManager = lazy(() => import("@/pages/partner-affiliates-manager"));
const Notifications = lazy(() => import("@/pages/notifications"));
const PartnerBoard = lazy(() => import("@/pages/partner-board"));
const PartnerBoardDetail = lazy(() => import("@/pages/partner-board-detail"));
const Payment = lazy(() => import("@/pages/payment"));
const PaymentSuccess = lazy(() => import("@/pages/payment-success"));
const PaymentFail = lazy(() => import("@/pages/payment-fail"));
const Guide = lazy(() => import("@/pages/guide"));
const NotFound = lazy(() => import("@/pages/not-found"));

const AdminDashboard = lazy(() => import("@/pages/admin/dashboard"));
const AdminUsers = lazy(() => import("@/pages/admin/users"));
const AdminPremiumGuides = lazy(() => import("@/pages/admin/premium-guides"));
const AdminPremiumContent = lazy(() => import("@/pages/admin/premium-content"));
const AdminPayments = lazy(() => import("@/pages/admin/payments"));
const AdminAnalytics = lazy(() => import("@/pages/admin/analytics"));
const AdminBusinessApprovals = lazy(() => import("@/pages/admin/business-approvals"));
const AdminBusinessRegistrations = lazy(() => import("@/pages/admin/business-registrations"));
const AdminInquiries = lazy(() => import("@/pages/admin/inquiries"));
const AdminAnnouncements = lazy(() => import("@/pages/admin/announcements"));
const AdminPartnerBoardWrite = lazy(() => import("@/pages/admin/partner-board-write"));
const AdminSalesLeads = lazy(() => import("@/pages/admin/sales-leads"));
const AdminPartnerManagers = lazy(() => import("@/pages/admin/partner-managers"));

function Routes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/my-list" component={MyList} />
        <Route path="/my-reservations" component={MyReservations} />
        <Route path="/business-reservations" component={BusinessReservations} />
        <Route path="/partner-reservations/:partnerId" component={PartnerReservations} />
        <Route path="/notifications" component={Notifications} />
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
        <Route path="/guides">
          {() => {
            const [, setLocation] = useLocation();
            useEffect(() => { setLocation("/travel-tips", { replace: true }); }, []);
            return null;
          }}
        </Route>
        <Route path="/guides/:id">
          {(params) => {
            const [, setLocation] = useLocation();
            useEffect(() => { setLocation(`/premium-guide/${params.id}`, { replace: true }); }, []);
            return null;
          }}
        </Route>
        <Route path="/premium" component={Premium} />
        <Route path="/premium-guide/:id" component={PremiumGuideDetail} />
        <Route path="/weather" component={Weather} />
        <Route path="/currency" component={Currency} />
        <Route path="/airport" component={Airport} />
        <Route path="/emergency" component={Emergency} />
        <Route path="/community" component={Community} />
        <Route path="/community/:category/write" component={CommunityWrite} />
        <Route path="/community/:category/edit/:postNumber" component={CommunityWrite} />
        <Route path="/community/:category/:postNumber" component={CommunityPostDetail} />
        <Route path="/community/:category" component={CommunityBoard} />
        <Route path="/business-inquiry" component={BusinessInquiry} />
        <Route path="/itinerary">{() => <PremiumMemberGate><Itinerary /></PremiumMemberGate>}</Route>
        <Route path="/communication-cards" component={CommunicationCards} />
        <Route path="/login" component={Login} />
        <Route path="/reset-password" component={ResetPassword} />
        <Route path="/terms" component={Terms} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/my-business" component={MyBusiness} />
        <Route path="/my-business/:id/dashboard" component={BusinessDashboard} />
        <Route path="/business/:id" component={BusinessDetail} />
        <Route path="/partner-board" component={PartnerBoard} />
        <Route path="/partner-board/:id" component={PartnerBoardDetail} />
        <Route path="/partner-affiliates/:partnerId" component={PartnerAffiliatesManager} />
        <Route path="/guide" component={Guide} />
        <Route path="/payment" component={Payment} />
        <Route path="/payment/success" component={PaymentSuccess} />
        <Route path="/payment/fail" component={PaymentFail} />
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
        <Route path="/admin/premium-guides">
          {() => (
            <AdminGuard>
              <AdminPremiumGuides />
            </AdminGuard>
          )}
        </Route>
        <Route path="/admin/premium-content">
          {() => (
            <AdminGuard>
              <AdminPremiumContent />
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
        <Route path="/admin/analytics">
          {() => (
            <AdminGuard>
              <AdminAnalytics />
            </AdminGuard>
          )}
        </Route>
        <Route path="/admin/business-approvals">
          {() => (
            <AdminGuard>
              <AdminBusinessApprovals />
            </AdminGuard>
          )}
        </Route>
        <Route path="/admin/business-registrations">
          {() => (
            <AdminGuard>
              <AdminBusinessRegistrations />
            </AdminGuard>
          )}
        </Route>
        <Route path="/admin/inquiries">
          {() => (
            <AdminGuard>
              <AdminInquiries />
            </AdminGuard>
          )}
        </Route>
        <Route path="/admin/announcements">
          {() => (
            <AdminGuard>
              <AdminAnnouncements />
            </AdminGuard>
          )}
        </Route>
        <Route path="/admin/sales-leads">
          {() => (
            <AdminGuard>
              <AdminSalesLeads />
            </AdminGuard>
          )}
        </Route>
        <Route path="/admin/partner-managers">
          {() => (
            <AdminGuard>
              <AdminPartnerManagers />
            </AdminGuard>
          )}
        </Route>
        <Route path="/admin/partner-board/write">
          {() => (
            <AdminGuard>
              <AdminPartnerBoardWrite />
            </AdminGuard>
          )}
        </Route>
        <Route path="/admin/partner-board/edit/:id">
          {() => (
            <AdminGuard>
              <AdminPartnerBoardWrite />
            </AdminGuard>
          )}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function PasswordChangeChecker() {
  const { data: user } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
  });
  
  if (!user) return null;
  
  return <PasswordChangeModal />;
}

function AppContent() {
  const [location] = useLocation();
  const isAdminPage = location.startsWith('/admin');
  
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A]">
      <ScrollToTop />
      <PageTracker />
      <Routes />
      {!isAdminPage && <BottomTabNav />}
      <PasswordChangeChecker />
      {!isAdminPage && <ReservationAlertPopup />}
      {!isAdminPage && <TourPageBanner />}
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
