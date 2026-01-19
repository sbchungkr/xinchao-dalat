import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { Crown, Check, Star, Sparkles, Gift, Shield } from "lucide-react";

export default function PremiumRequired() {
  const [, setLocation] = useLocation();
  const { primaryColor } = useTheme();

  const premiumBenefits = [
    { icon: Star, text: "광고 없는 깔끔한 화면" },
    { icon: Sparkles, text: "프리미엄 전용 콘텐츠 접근" },
    { icon: Gift, text: "특별 할인 쿠폰 제공" },
    { icon: Shield, text: "우선 고객 지원" },
  ];

  const plans = [
    {
      id: "monthly",
      name: "월간 구독",
      price: "9,900",
      period: "월",
      description: "매월 자동 갱신",
      popular: false,
    },
    {
      id: "yearly",
      name: "연간 구독",
      price: "79,000",
      period: "년",
      description: "월 6,583원 (33% 할인)",
      popular: true,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader title="프리미엄 멤버십" />
      
      <div className="px-4 py-6">
        <div className="flex flex-col items-center mb-8">
          <div 
            className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: `${primaryColor}20` }}
          >
            <Crown className="w-10 h-10" style={{ color: primaryColor }} />
          </div>
          
          <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2 text-center">
            프리미엄 회원 전용
          </h2>
          
          <p className="text-[#666666] dark:text-[#999999] text-center max-w-sm">
            프리미엄 멤버십에 가입하시면 더 많은 혜택을 누리실 수 있습니다.
          </p>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-5 mb-6 shadow-sm">
          <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-4 flex items-center gap-2">
            <Crown className="w-5 h-5" style={{ color: primaryColor }} />
            프리미엄 혜택
          </h3>
          
          <div className="space-y-3">
            {premiumBenefits.map((benefit, index) => (
              <div key={index} className="flex items-center gap-3">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${primaryColor}15` }}
                >
                  <benefit.icon className="w-4 h-4" style={{ color: primaryColor }} />
                </div>
                <span className="text-[#333333] dark:text-[#CCCCCC]">{benefit.text}</span>
              </div>
            ))}
          </div>
        </div>

        <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-4">
          요금제 선택
        </h3>
        
        <div className="space-y-3 mb-6">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              className={`relative bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-sm border-2 transition-all cursor-pointer hover:shadow-md ${
                plan.popular 
                  ? 'border-opacity-100' 
                  : 'border-transparent'
              }`}
              style={{ borderColor: plan.popular ? primaryColor : 'transparent' }}
              data-testid={`plan-${plan.id}`}
            >
              {plan.popular && (
                <div 
                  className="absolute -top-3 left-4 px-3 py-1 rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  인기
                </div>
              )}
              
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {plan.name}
                  </h4>
                  <p className="text-sm text-[#666666] dark:text-[#999999]">
                    {plan.description}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold" style={{ color: primaryColor }}>
                    ₩{plan.price}
                  </span>
                  <span className="text-sm text-[#666666] dark:text-[#999999]">
                    /{plan.period}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button
          className="w-full h-14 text-white font-bold text-lg rounded-xl mb-4"
          style={{ backgroundColor: primaryColor }}
          data-testid="button-subscribe-premium"
        >
          <Crown className="w-5 h-5 mr-2" />
          프리미엄 가입하기
        </Button>

        <p className="text-xs text-center text-[#999999] dark:text-[#666666]">
          구독은 언제든지 취소할 수 있습니다.
          <br />
          자세한 내용은 이용약관을 참조해주세요.
        </p>
      </div>
    </div>
  );
}
