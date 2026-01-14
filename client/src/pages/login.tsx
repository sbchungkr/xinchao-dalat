import { useEffect } from "react";
import { useLocation } from "wouter";
import { User, ArrowLeft, Crown } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";

export default function Login() {
  const [, setLocation] = useLocation();
  const { user, isLoading } = useAuth();
  const { primaryColor } = useTheme();

  useEffect(() => {
    if (user && !isLoading) {
      setLocation("/settings");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: primaryColor, borderTopColor: 'transparent' }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#2A2C2E]/80 backdrop-blur-xl border-b border-[#E0E0E0]/50 dark:border-[#404244]/50">
        <div className="flex items-center justify-between px-4 py-3 max-w-lg lg:max-w-4xl mx-auto">
          <button
            onClick={() => setLocation("/settings")}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 text-[#1A1A1A] dark:text-[#ECEDEE]" />
          </button>
          <h1 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
            로그인
          </h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="px-4 py-8 max-w-lg mx-auto">
        <div className="text-center mb-8">
          <div 
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: `${primaryColor}20` }}
          >
            <User className="w-10 h-10" style={{ color: primaryColor }} />
          </div>
          <h2 className="text-2xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">
            XinChao DaNang
          </h2>
          <p className="text-[#666666] dark:text-[#BBBBBB]">
            로그인하여 더 많은 기능을 이용하세요
          </p>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_8px_rgba(0,0,0,0.08)] p-6 mb-6">
          <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-4 text-center">
            소셜 로그인
          </h3>
          
          <div className="space-y-3">
            <a
              href="/api/login"
              className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl text-white font-medium transition-colors"
              style={{ backgroundColor: primaryColor }}
              data-testid="button-login"
            >
              <User className="w-5 h-5" />
              로그인하기
            </a>
          </div>
          
          <p className="text-xs text-center text-[#999999] dark:text-[#777777] mt-4">
            Google, GitHub, Apple 등으로 로그인할 수 있습니다
          </p>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_8px_rgba(0,0,0,0.08)] p-6">
          <div className="flex items-start gap-3">
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${primaryColor}20` }}
            >
              <Crown className="w-5 h-5" style={{ color: primaryColor }} />
            </div>
            <div>
              <h4 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">
                회원 혜택
              </h4>
              <ul className="text-sm text-[#666666] dark:text-[#BBBBBB] space-y-1">
                <li>• 무제한 쿠폰 발급</li>
                <li>• 나만의 여행 리스트 저장</li>
                <li>• 실시간 환율 알림</li>
                <li>• 커뮤니티 참여</li>
              </ul>
            </div>
          </div>
        </div>

        <p className="text-xs text-center text-[#999999] dark:text-[#777777] mt-6">
          로그인 시 <span className="underline">이용약관</span> 및{" "}
          <span className="underline">개인정보처리방침</span>에 동의하게 됩니다.
        </p>
      </main>
    </div>
  );
}
