import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { Crown, Check, Star, Sparkles, Gift, Shield, Calendar, MessageSquare, MapPin, Users } from "lucide-react";

export default function PremiumRequired() {
  const [, setLocation] = useLocation();
  const { primaryColor } = useTheme();

  const premiumBenefits = [
    { icon: Sparkles, text: "프리미엄 전용 콘텐츠" },
    { icon: Gift, text: "특별 할인쿠폰 제공" },
    { icon: Calendar, text: "나만의 여행 일정표" },
    { icon: MessageSquare, text: "한국어-베트남어 소통카드" },
    { icon: Star, text: "베트남어 고급번역기" },
    { icon: MapPin, text: "로컬 사람들만 아는 시크릿 장소정보" },
    { icon: Users, text: "각종 커뮤니티 참여" },
    { icon: Shield, text: "우선 고객 지원" },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader title="프리미엄 멤버십" icon={Crown} />
      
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
            프리미엄 멤버십에 가입하시면<br />더 많은 혜택을 누리실 수 있습니다.
          </p>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 mb-6 shadow-sm">
          <h3 className="font-bold text-base text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <Crown className="w-4 h-4" style={{ color: primaryColor }} />
            프리미엄 회원 혜택
          </h3>
          
          <div className="space-y-1.5">
            {premiumBenefits.map((benefit, index) => (
              <div key={index} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                <span className="text-sm text-[#333333] dark:text-[#CCCCCC]">{benefit.text}</span>
              </div>
            ))}
          </div>
        </div>

        <Button
          className="w-full h-14 text-white font-bold text-lg rounded-xl mb-4 border-0"
          style={{ backgroundColor: primaryColor }}
          onClick={() => setLocation("/payment?tab=subscription")}
          data-testid="button-subscribe-premium"
        >
          <Crown className="w-5 h-5 mr-2" />
          프리미엄 회원 가입하기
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
