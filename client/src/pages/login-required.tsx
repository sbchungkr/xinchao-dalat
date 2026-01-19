import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { LogIn, UserPlus, Lock } from "lucide-react";

interface LoginRequiredProps {
  title?: string;
  message?: string;
}

export default function LoginRequired({ 
  title = "로그인이 필요합니다",
  message = "이 기능을 이용하려면 로그인이 필요합니다."
}: LoginRequiredProps) {
  const [, setLocation] = useLocation();
  const { primaryColor } = useTheme();

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A]">
      <PageHeader title="로그인 필요" />
      
      <div className="flex flex-col items-center justify-center px-6 py-16">
        <div 
          className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
          style={{ backgroundColor: `${primaryColor}20` }}
        >
          <Lock className="w-10 h-10" style={{ color: primaryColor }} />
        </div>
        
        <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 text-center">
          {title}
        </h2>
        
        <p className="text-[#666666] dark:text-[#999999] text-center mb-8 max-w-sm">
          {message}
        </p>

        <div className="w-full max-w-sm space-y-3">
          <Button
            onClick={() => setLocation("/login")}
            className="w-full h-12 text-white font-semibold rounded-xl"
            style={{ backgroundColor: primaryColor }}
            data-testid="button-go-to-login"
          >
            <LogIn className="w-5 h-5 mr-2" />
            로그인하기
          </Button>
          
          <Button
            onClick={() => setLocation("/login?mode=register")}
            variant="outline"
            className="w-full h-12 font-semibold rounded-xl border-2"
            style={{ borderColor: primaryColor, color: primaryColor }}
            data-testid="button-go-to-register"
          >
            <UserPlus className="w-5 h-5 mr-2" />
            회원가입하기
          </Button>
        </div>

        <div className="mt-8 p-4 bg-white dark:bg-[#2A2C2E] rounded-xl shadow-sm max-w-sm w-full">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
            회원 혜택
          </h3>
          <ul className="text-sm text-[#666666] dark:text-[#999999] space-y-2">
            <li>나만의 여행 리스트 저장</li>
            <li>프리미엄 정보 제공</li>
            <li>일정표 및 각종 소통카드 제공</li>
            <li>로컬사람들만 아는 시크릿 명소정보 제공</li>
            <li>커뮤니티 참여</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
