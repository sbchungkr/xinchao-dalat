import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, CreditCard, Megaphone, Building2, Check, ArrowLeft, Star, Sparkles, Target, Search as SearchIcon, Crown } from "lucide-react";
import { useLocation, Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

declare global {
  interface Window {
    TossPayments: any;
  }
}

// 토스페이먼츠 결제창을 전체 화면으로 만드는 함수
function applyFullScreenToPaymentModal() {
  const isMobile = window.innerWidth <= 768;
  if (!isMobile) return null;

  const style = document.createElement('style');
  style.id = 'toss-payment-fullscreen-style';
  style.textContent = `
    body.payment-modal-open {
      overflow: hidden !important;
      position: fixed !important;
      width: 100% !important;
      height: 100% !important;
    }
    body > div:last-child,
    body > div:last-child > div,
    body > div:last-child iframe {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      height: 100dvh !important;
      max-width: none !important;
      max-height: none !important;
      min-width: 100vw !important;
      min-height: 100vh !important;
      z-index: 999999 !important;
      border: none !important;
      margin: 0 !important;
      padding: 0 !important;
      transform: none !important;
    }
  `;
  document.head.appendChild(style);

  // MutationObserver로 SDK가 생성하는 요소 감지
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) {
          // iframe 또는 결제 관련 div 감지
          if (node.tagName === 'IFRAME' || node.querySelector?.('iframe')) {
            const iframe = node.tagName === 'IFRAME' ? node : node.querySelector('iframe');
            if (iframe) {
              (iframe as HTMLElement).style.cssText = `
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                width: 100vw !important;
                height: 100vh !important;
                max-width: none !important;
                max-height: none !important;
                z-index: 999999 !important;
                border: none !important;
              `;
            }
            if (node.tagName !== 'IFRAME') {
              node.style.cssText = `
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                width: 100vw !important;
                height: 100vh !important;
                z-index: 999999 !important;
              `;
            }
          }
        }
      });
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });

  return { style, observer };
}

function cleanupFullScreenStyle(cleanup: { style: HTMLStyleElement; observer: MutationObserver } | null) {
  if (cleanup) {
    cleanup.observer.disconnect();
    cleanup.style.remove();
  }
  document.body.classList.remove("payment-modal-open");
}

interface ClientKeyData {
  clientKey: string;
  isTestMode: boolean;
}

interface OrderData {
  orderId: string;
  orderName: string;
  amount: number;
  customerEmail?: string;
  customerName: string;
}

interface EntryPlan {
  id: string;
  planId?: string;
  name: string;
  description: string;
  amount: number;
  duration: number;
  features: string[];
  isFeatured: boolean;
  isPremium: boolean;
  sortOrder: number;
}

interface AdPlan {
  id: string;
  adType: string;
  name: string;
  description: string;
  duration: number;
  amount: number;
  features: string[];
  sortOrder: number;
}

const adTypeIcons: Record<string, any> = {
  banner_top: Megaphone,
  banner_bottom: Megaphone,
  featured_list: Star,
  category_highlight: Sparkles,
  search_boost: SearchIcon,
};

interface SubscriptionPlan {
  id: string;
  name: string;
  originalPrice: number;
  price: number;
  period: string;
  periodMonths: number;
  discount: string;
  popular: boolean;
}

const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "monthly",
    name: "월간 구독",
    originalPrice: 9900,
    price: 3300,
    period: "월",
    periodMonths: 1,
    discount: "67%",
    popular: false,
  },
  {
    id: "biannual",
    name: "6개월 구독",
    originalPrice: 59400,
    price: 5500,
    period: "6개월",
    periodMonths: 6,
    discount: "91%",
    popular: false,
  },
  {
    id: "yearly",
    name: "연간 구독",
    originalPrice: 118800,
    price: 11000,
    period: "년",
    periodMonths: 12,
    discount: "91%",
    popular: true,
  },
  {
    id: "lifetime",
    name: "평생 이용권",
    originalPrice: 199000,
    price: 25000,
    period: "평생",
    periodMonths: 999,
    discount: "87%",
    popular: false,
  },
];

export default function PaymentPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // 회원 유형에 따른 탭 접근 권한 확인
  const isBusinessUser = user?.role === "business" || user?.role === "exchange";
  const isGeneralUser = user?.role === "general" || !user?.role;
  const isAdmin = user?.role === "admin" || user?.role === "subadmin";
  
  // 역할별 허용 탭 정의
  const getAllowedTabs = (): string[] => {
    if (isAdmin) return ["subscription", "entry", "advertisement"];
    if (isBusinessUser) return ["entry", "advertisement", "subscription"]; // 사업자는 프리미엄도 사용 가능
    return ["subscription"]; // 일반회원은 프리미엄 구독만
  };
  
  const allowedTabs = getAllowedTabs();
  
  const urlParams = new URLSearchParams(window.location.search);
  const requestedTab = urlParams.get("tab");
  
  // 역할에 따른 기본 탭 및 허용 탭 설정
  const getDefaultTab = () => {
    // 요청된 탭이 허용 목록에 있는지 확인
    if (requestedTab && allowedTabs.includes(requestedTab)) {
      return requestedTab;
    }
    // 허용 목록의 첫 번째 탭을 기본값으로 반환
    return allowedTabs[0];
  };
  
  const [activeTab, setActiveTab] = useState(getDefaultTab());
  
  // 탭 변경 핸들러 (허용된 탭만 접근 가능)
  const handleTabChange = (value: string) => {
    if (allowedTabs.includes(value)) {
      setActiveTab(value);
    }
  };
  const [selectedPlan, setSelectedPlan] = useState<EntryPlan | AdPlan | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [adDetails, setAdDetails] = useState({
    title: "",
    description: "",
    linkUrl: "",
    businessId: "",
    categoryId: "",
  });

  const { data: clientKeyData } = useQuery<ClientKeyData>({
    queryKey: ["/api/payments/client-key"],
  });

  const { data: entryPlans, isLoading: loadingEntry } = useQuery<EntryPlan[]>({
    queryKey: ["/api/payments/entry-plans"],
  });

  const { data: adPlans, isLoading: loadingAds } = useQuery<AdPlan[]>({
    queryKey: ["/api/payments/ad-plans"],
  });

  const { data: myBusinesses } = useQuery<Array<{ id: number; businessName: string }>>({
    queryKey: ["/api/business/my-registrations"],
    enabled: !!user,
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: { 
      paymentType: string; 
      planId: string; 
      businessId?: number;
      adTitle?: string;
      adDescription?: string;
      adLinkUrl?: string;
      adImageUrl?: string;
      targetCategoryId?: string;
    }): Promise<OrderData> => {
      const response = await apiRequest("POST", "/api/payments/order", data);
      return response.json();
    },
  });

  const handlePayment = async (plan: EntryPlan | AdPlan, paymentType: "entry" | "advertisement") => {
    if (!user) {
      toast({ title: "로그인이 필요합니다", description: "결제를 진행하려면 로그인해주세요.", variant: "destructive" });
      setLocation("/login?redirect=/payment");
      return;
    }

    if (paymentType === "advertisement" && (!adDetails.title || !adDetails.linkUrl)) {
      toast({ title: "광고 정보를 입력해주세요", description: "광고 제목과 링크 URL은 필수입니다.", variant: "destructive" });
      return;
    }

    const amount = 'amount' in plan ? plan.amount : 0;
    if (amount === 0) {
      toast({ title: "무료 플랜입니다", description: "무료 플랜은 결제가 필요하지 않습니다." });
      return;
    }

    setIsProcessing(true);

    try {
      const planId = plan.id;
      const orderData = await createOrderMutation.mutateAsync({
        paymentType: paymentType === "entry" ? "business_entry" : "advertisement",
        planId,
        businessId: adDetails.businessId ? parseInt(adDetails.businessId) : undefined,
        adTitle: adDetails.title || undefined,
        adDescription: adDetails.description || undefined,
        adLinkUrl: adDetails.linkUrl || undefined,
        targetCategoryId: adDetails.categoryId || undefined,
      });

      if (!clientKeyData?.clientKey) {
        throw new Error("결제 클라이언트 키를 불러올 수 없습니다.");
      }

      const { loadTossPayments } = await import("@tosspayments/tosspayments-sdk");
      const tossPayments = await loadTossPayments(clientKeyData.clientKey);
      const payment = tossPayments.payment({ customerKey: `user-${user.id}` });

      const successUrl = `${window.location.origin}/payment/success`;
      const failUrl = `${window.location.origin}/payment/fail`;

      document.body.classList.add("payment-modal-open");
      const cleanup = applyFullScreenToPaymentModal();
      
      await payment.requestPayment({
        method: "CARD",
        amount: {
          value: orderData.amount,
          currency: "KRW",
        },
        orderId: orderData.orderId,
        orderName: orderData.orderName,
        successUrl,
        failUrl,
        customerEmail: user.email || undefined,
        customerName: user.displayName || "고객",
      });
      
      cleanupFullScreenStyle(cleanup);
    } catch (error: any) {
      console.error("Payment error:", error);
      toast({ title: "결제 오류", description: error.message || "결제 처리 중 오류가 발생했습니다.", variant: "destructive" });
    } finally {
      document.body.classList.remove("payment-modal-open");
      setIsProcessing(false);
    }
  };

  // 사업자 전환 결제 핸들러
  const handleBusinessUpgradePayment = async () => {
    if (!user) {
      toast({ title: "로그인이 필요합니다", description: "결제를 진행하려면 로그인해주세요.", variant: "destructive" });
      setLocation("/login?redirect=/payment?tab=subscription");
      return;
    }

    setIsProcessing(true);

    try {
      const orderData = await createOrderMutation.mutateAsync({
        paymentType: "business_upgrade",
        planId: "business_upgrade",
      });

      if (!clientKeyData?.clientKey) {
        throw new Error("결제 클라이언트 키를 불러올 수 없습니다.");
      }

      const { loadTossPayments } = await import("@tosspayments/tosspayments-sdk");
      const tossPayments = await loadTossPayments(clientKeyData.clientKey);
      const payment = tossPayments.payment({ customerKey: `user-${user.id}` });

      const successUrl = `${window.location.origin}/payment/success`;
      const failUrl = `${window.location.origin}/payment/fail`;

      document.body.classList.add("payment-modal-open");
      const cleanup = applyFullScreenToPaymentModal();
      
      await payment.requestPayment({
        method: "CARD",
        amount: { currency: "KRW", value: orderData.amount },
        orderId: orderData.orderId,
        orderName: orderData.orderName,
        successUrl,
        failUrl,
        customerEmail: user.email || undefined,
        customerName: user.displayName || "고객",
      });
      
      cleanupFullScreenStyle(cleanup);
    } catch (error: any) {
      console.error("Business upgrade payment error:", error);
      toast({ title: "결제 오류", description: error.message || "결제 처리 중 오류가 발생했습니다.", variant: "destructive" });
    } finally {
      document.body.classList.remove("payment-modal-open");
      setIsProcessing(false);
    }
  };

  const handleSubscriptionPayment = async (plan: SubscriptionPlan) => {
    if (!user) {
      toast({ title: "로그인이 필요합니다", description: "결제를 진행하려면 로그인해주세요.", variant: "destructive" });
      setLocation("/login?redirect=/payment?tab=subscription");
      return;
    }

    setIsProcessing(true);

    try {
      const orderData = await createOrderMutation.mutateAsync({
        paymentType: "subscription",
        planId: plan.id,
      });

      if (!clientKeyData?.clientKey) {
        throw new Error("결제 클라이언트 키를 불러올 수 없습니다.");
      }

      const { loadTossPayments } = await import("@tosspayments/tosspayments-sdk");
      const tossPayments = await loadTossPayments(clientKeyData.clientKey);
      const payment = tossPayments.payment({ customerKey: `user-${user.id}` });

      const successUrl = `${window.location.origin}/payment/success`;
      const failUrl = `${window.location.origin}/payment/fail`;

      document.body.classList.add("payment-modal-open");
      const cleanup = applyFullScreenToPaymentModal();
      
      await payment.requestPayment({
        method: "CARD",
        amount: { currency: "KRW", value: orderData.amount },
        orderId: orderData.orderId,
        orderName: orderData.orderName,
        successUrl,
        failUrl,
        customerEmail: user.email || undefined,
        customerName: user.displayName || "고객",
      });
      
      cleanupFullScreenStyle(cleanup);
    } catch (error: any) {
      console.error("Subscription payment error:", error);
      toast({ title: "결제 오류", description: error.message || "결제 처리 중 오류가 발생했습니다.", variant: "destructive" });
    } finally {
      document.body.classList.remove("payment-modal-open");
      setIsProcessing(false);
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <CardTitle>로그인이 필요합니다</CardTitle>
            <CardDescription>결제 서비스를 이용하려면 먼저 로그인해주세요.</CardDescription>
          </CardHeader>
          <CardFooter className="justify-center">
            <Button onClick={() => setLocation("/login?redirect=/payment")} data-testid="button-login">
              로그인하기
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 min-h-screen">
      <div className="flex items-center gap-2 mb-4 sm:mb-6">
        <Button variant="ghost" size="icon" className="shrink-0" onClick={() => window.history.back()} data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-lg sm:text-2xl font-bold">결제</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {isGeneralUser && !isAdmin && "프리미엄 멤버십 구독"}
            {isBusinessUser && !isAdmin && "입점비 및 광고비 결제"}
            {isAdmin && "결제 관리"}
          </p>
        </div>
      </div>

      {clientKeyData?.isTestMode && (
        <div className="mb-3 sm:mb-4 p-2 sm:p-3 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700 rounded-lg">
          <p className="text-xs sm:text-sm text-yellow-800 dark:text-yellow-200">
            테스트 모드입니다. 실제 결제가 이루어지지 않습니다.
          </p>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        {/* 관리자: 모든 탭 표시 */}
        {isAdmin && (
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="subscription" className="text-xs sm:text-sm px-2 sm:px-4" data-testid="tab-subscription">
              <Crown className="w-4 h-4 sm:mr-2 shrink-0" />
              <span className="hidden sm:inline">프리미엄 구독</span>
              <span className="sm:hidden">구독</span>
            </TabsTrigger>
            <TabsTrigger value="entry" className="text-xs sm:text-sm px-2 sm:px-4" data-testid="tab-entry">
              <Building2 className="w-4 h-4 sm:mr-2 shrink-0" />
              <span className="hidden sm:inline">입점비</span>
              <span className="sm:hidden">입점</span>
            </TabsTrigger>
            <TabsTrigger value="advertisement" className="text-xs sm:text-sm px-2 sm:px-4" data-testid="tab-advertisement">
              <Megaphone className="w-4 h-4 sm:mr-2 shrink-0" />
              <span className="hidden sm:inline">광고비</span>
              <span className="sm:hidden">광고</span>
            </TabsTrigger>
          </TabsList>
        )}
        
        {/* 일반회원: 탭 없이 바로 프리미엄 화면 표시 - 탭 숨김 */}
        
        {/* 사업자회원: 입점비 + 광고비 + 프리미엄 구독(선택) 표시 */}
        {isBusinessUser && !isAdmin && (
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="entry" className="text-xs sm:text-sm px-2 sm:px-4" data-testid="tab-entry">
              <Building2 className="w-4 h-4 sm:mr-2 shrink-0" />
              <span className="hidden sm:inline">입점비</span>
              <span className="sm:hidden">입점</span>
            </TabsTrigger>
            <TabsTrigger value="advertisement" className="text-xs sm:text-sm px-2 sm:px-4" data-testid="tab-advertisement">
              <Megaphone className="w-4 h-4 sm:mr-2 shrink-0" />
              <span className="hidden sm:inline">광고비</span>
              <span className="sm:hidden">광고</span>
            </TabsTrigger>
            <TabsTrigger value="subscription" className="text-xs sm:text-sm px-2 sm:px-4" data-testid="tab-subscription">
              <Crown className="w-4 h-4 sm:mr-2 shrink-0" />
              <span className="hidden sm:inline">프리미엄</span>
              <span className="sm:hidden">구독</span>
            </TabsTrigger>
          </TabsList>
        )}

        {/* 프리미엄 구독 - 모든 역할 접근 가능 */}
        {allowedTabs.includes("subscription") && (
        <TabsContent value="subscription" className="space-y-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">프리미엄 멤버십</h2>
            <p className="text-sm text-muted-foreground">광고 없는 깔끔한 화면과 프리미엄 전용 콘텐츠를 이용하세요</p>
          </div>

          {/* 프리미엄 회원 혜택 - 타이틀 바로 아래 */}
          <div className="bg-muted/50 rounded-lg p-3 sm:p-4">
            <h3 className="font-semibold mb-2 flex items-center gap-2 text-sm sm:text-base">
              <Star className="w-4 h-4 text-yellow-500 shrink-0" />
              프리미엄 회원 혜택
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 text-xs sm:text-sm">
              <li className="flex items-center gap-2"><Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 shrink-0" />프리미엄 전용 콘텐츠</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 shrink-0" />특별 할인쿠폰 제공</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 shrink-0" />나만의 여행 일정표</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 shrink-0" />한국어-베트남어 소통카드</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 shrink-0" />베트남어 고급번역기</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 shrink-0" />로컬 사람들만 아는 시크릿 장소정보</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 shrink-0" />각종 커뮤니티 참여</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 shrink-0" />우선 고객 지원</li>
            </ul>
          </div>

          {/* 구독 플랜 카드들 - 높이 통일 */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {subscriptionPlans.map((plan) => (
              <Card 
                key={plan.id} 
                className={`relative cursor-pointer transition-all hover-elevate h-full flex flex-col ${plan.popular ? "ring-2 ring-primary" : ""}`}
                data-testid={`card-subscription-${plan.id}`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary text-xs">추천</Badge>
                )}
                <CardHeader className="pb-2 p-3 sm:p-4 sm:pb-2">
                  <div className="flex items-center gap-1 sm:gap-2">
                    <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 shrink-0" />
                    <CardTitle className="text-sm sm:text-base truncate">{plan.name}</CardTitle>
                  </div>
                  <Badge variant="destructive" className="w-fit text-xs">{plan.discount} 할인</Badge>
                </CardHeader>
                <CardContent className="space-y-2 p-3 pt-0 sm:p-4 sm:pt-0 flex-grow">
                  <div>
                    <p className="text-xs text-muted-foreground line-through">{plan.originalPrice.toLocaleString()}원</p>
                    <p className="text-lg sm:text-2xl font-bold text-primary">{plan.price.toLocaleString()}<span className="text-xs sm:text-sm font-normal text-muted-foreground">원/{plan.period}</span></p>
                  </div>
                </CardContent>
                <CardFooter className="p-3 pt-0 sm:p-4 sm:pt-0 mt-auto">
                  <Button 
                    className="w-full text-xs sm:text-sm" 
                    size="sm"
                    disabled={isProcessing}
                    onClick={() => handleSubscriptionPayment(plan)}
                    data-testid={`button-subscribe-${plan.id}`}
                  >
                    {isProcessing ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                    구독하기
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          
          {/* 일반회원에게 사업자 전환 안내 - 클릭 시 사업자 전환 결제 */}
          {isGeneralUser && !isAdmin && (
            <Card 
              className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-200 dark:border-blue-800 cursor-pointer hover-elevate"
              onClick={() => handleBusinessUpgradePayment()}
              data-testid="card-business-upgrade"
            >
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Building2 className="w-8 h-8 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-sm sm:text-base">사업자이신가요?</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                        사업자 회원으로 전환하시면 업소 등록 및 광고 서비스를 이용하실 수 있습니다.
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-medium">
                        전환 비용: 50,000원 (1회)
                      </p>
                    </div>
                  </div>
                  <Button 
                    size="sm"
                    className="shrink-0"
                    disabled={isProcessing}
                    data-testid="button-business-upgrade"
                  >
                    {isProcessing ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                    사업자 전환하기
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        )}

        {/* 입점비 - 사업자/관리자만 접근 가능 */}
        {allowedTabs.includes("entry") && (
        <TabsContent value="entry" className="space-y-4">
          <div className="mb-4">
            <h2 className="text-base sm:text-lg font-semibold">업소 입점 플랜</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">비즈니스 등록에 적합한 플랜을 선택하세요</p>
          </div>

          {loadingEntry ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {entryPlans?.map((plan) => (
                <Card 
                  key={plan.id} 
                  className={`relative cursor-pointer transition-all hover-elevate ${selectedPlan?.id === plan.id ? "ring-2 ring-primary" : ""}`}
                  onClick={() => setSelectedPlan(plan)}
                  data-testid={`card-plan-${plan.id}`}
                >
                  {plan.id === "plan-standard" && (
                    <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary text-xs">인기</Badge>
                  )}
                  <CardHeader className="p-3 sm:p-4">
                    <CardTitle className="flex items-center justify-between gap-2 flex-wrap text-sm sm:text-base">
                      {plan.name}
                      {plan.amount === 0 ? (
                        <Badge variant="secondary" className="text-xs">무료</Badge>
                      ) : (
                        <span className="text-base sm:text-xl font-bold text-primary">{plan.amount.toLocaleString()}원</span>
                      )}
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">{plan.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 p-3 pt-0 sm:p-4 sm:pt-0">
                    <ul className="space-y-1.5">
                      {plan.features?.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm">
                          <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 mt-0.5 shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter className="p-3 pt-0 sm:p-4 sm:pt-0">
                    <Button 
                      className="w-full text-xs sm:text-sm" 
                      size="sm"
                      disabled={isProcessing || plan.amount === 0}
                      onClick={(e) => { e.stopPropagation(); handlePayment(plan, "entry"); }}
                      data-testid={`button-pay-${plan.id}`}
                    >
                      {isProcessing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                      {plan.amount === 0 ? "무료 등록" : "결제하기"}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        )}

        {/* 광고비 - 사업자/관리자만 접근 가능 */}
        {allowedTabs.includes("advertisement") && (
        <TabsContent value="advertisement" className="space-y-4">
          <div className="mb-4">
            <h2 className="text-base sm:text-lg font-semibold">광고 상품</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">업소를 홍보할 광고 상품을 선택하세요</p>
          </div>

          <Card className="mb-4">
            <CardHeader className="p-3 sm:p-4">
              <CardTitle className="text-sm sm:text-lg">광고 정보 입력</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-3 pt-0 sm:p-4 sm:pt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ad-title" className="text-xs sm:text-sm">광고 제목 *</Label>
                  <Input 
                    id="ad-title" 
                    placeholder="광고 제목을 입력하세요" 
                    className="text-sm"
                    value={adDetails.title}
                    onChange={(e) => setAdDetails(prev => ({ ...prev, title: e.target.value }))}
                    data-testid="input-ad-title"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ad-link" className="text-xs sm:text-sm">링크 URL *</Label>
                  <Input 
                    id="ad-link" 
                    placeholder="https://example.com" 
                    className="text-sm"
                    value={adDetails.linkUrl}
                    onChange={(e) => setAdDetails(prev => ({ ...prev, linkUrl: e.target.value }))}
                    data-testid="input-ad-link"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ad-desc" className="text-xs sm:text-sm">광고 설명</Label>
                <Textarea 
                  id="ad-desc" 
                  placeholder="광고 설명을 입력하세요 (선택)" 
                  className="text-sm"
                  value={adDetails.description}
                  onChange={(e) => setAdDetails(prev => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  data-testid="input-ad-description"
                />
              </div>
              {myBusinesses && Array.isArray(myBusinesses) && myBusinesses.length > 0 && (
                <div className="space-y-1.5">
                  <Label htmlFor="business-select" className="text-xs sm:text-sm">연결할 업소 (선택)</Label>
                  <Select value={adDetails.businessId} onValueChange={(v) => setAdDetails(prev => ({ ...prev, businessId: v }))}>
                    <SelectTrigger id="business-select" className="text-sm" data-testid="select-business">
                      <SelectValue placeholder="업소를 선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      {myBusinesses.map((biz: any) => (
                        <SelectItem key={biz.id} value={biz.id.toString()}>{biz.businessName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {loadingAds ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {adPlans?.map((plan) => {
                const IconComponent = adTypeIcons[plan.adType] || Megaphone;
                return (
                  <Card 
                    key={plan.id} 
                    className={`cursor-pointer transition-all hover-elevate ${selectedPlan?.id === plan.id && !('planId' in selectedPlan) ? "ring-2 ring-primary" : ""}`}
                    onClick={() => setSelectedPlan(plan)}
                    data-testid={`card-ad-${plan.adType}`}
                  >
                    <CardHeader className="p-3 sm:p-4">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="p-1.5 sm:p-2 rounded-lg bg-primary/10">
                          <IconComponent className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-sm sm:text-base">{plan.name}</CardTitle>
                          <CardDescription className="text-xs">{plan.duration}일</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2 p-3 pt-0 sm:p-4 sm:pt-0">
                      <p className="text-xs sm:text-sm text-muted-foreground">{plan.description}</p>
                      <ul className="space-y-1">
                        {plan.features?.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs">
                            <Check className="h-3 w-3 text-green-500 mt-0.5 shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t">
                        <span className="text-base sm:text-xl font-bold text-primary">{plan.amount.toLocaleString()}원</span>
                      </div>
                    </CardContent>
                    <CardFooter className="p-3 pt-0 sm:p-4 sm:pt-0">
                      <Button 
                        className="w-full text-xs sm:text-sm" 
                        size="sm"
                        disabled={isProcessing || !adDetails.title || !adDetails.linkUrl}
                        onClick={(e) => { e.stopPropagation(); handlePayment(plan, "advertisement"); }}
                        data-testid={`button-pay-ad-${plan.adType}`}
                      >
                        {isProcessing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                        결제하기
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
