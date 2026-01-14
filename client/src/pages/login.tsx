import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { User, ArrowLeft, Crown, Loader2 } from "lucide-react";
import { SiGoogle, SiKakaotalk } from "react-icons/si";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { useQuery } from "@tanstack/react-query";

interface AuthUrls {
  google: string;
  kakao: string;
  googleConfigured: boolean;
  kakaoConfigured: boolean;
}

export default function Login() {
  const [, setLocation] = useLocation();
  const { user, isLoading } = useAuth();
  const { primaryColor } = useTheme();
  const [error, setError] = useState<string | null>(null);

  const { data: authUrls } = useQuery<AuthUrls>({
    queryKey: ["/api/auth/urls"],
  });

  useEffect(() => {
    if (user && !isLoading) {
      setLocation("/settings");
    }
  }, [user, isLoading, setLocation]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const errorParam = urlParams.get("error");
    if (errorParam) {
      switch (errorParam) {
        case "not_configured":
          setError("로그인 서비스가 아직 설정되지 않았습니다.");
          break;
        case "token_failed":
        case "oauth_failed":
          setError("로그인 중 오류가 발생했습니다. 다시 시도해주세요.");
          break;
        case "kakao_not_configured":
          setError("카카오 로그인이 아직 설정되지 않았습니다.");
          break;
        default:
          setError("로그인에 실패했습니다. 다시 시도해주세요.");
      }
    }
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: primaryColor }} />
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

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
            <p className="text-red-600 dark:text-red-400 text-sm text-center">{error}</p>
          </div>
        )}

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_8px_rgba(0,0,0,0.08)] p-6 mb-6">
          <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-4 text-center">
            소셜 로그인
          </h3>
          
          <div className="space-y-3">
            <a
              href="/api/auth/google"
              className={`w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-medium transition-all ${
                authUrls?.googleConfigured 
                  ? "bg-white dark:bg-[#3C3F41] border-2 border-[#E0E0E0] dark:border-[#505254] text-[#1A1A1A] dark:text-[#ECEDEE] hover:bg-[#F5F5F5] dark:hover:bg-[#4A4D4F]"
                  : "bg-gray-100 dark:bg-[#3C3F41] text-gray-400 dark:text-gray-500 cursor-not-allowed"
              }`}
              onClick={(e) => {
                if (!authUrls?.googleConfigured) {
                  e.preventDefault();
                  setError("Google 로그인이 아직 설정되지 않았습니다.");
                }
              }}
              data-testid="button-google-login"
            >
              <SiGoogle className="w-5 h-5 text-[#4285F4]" />
              Google로 로그인
            </a>

            <a
              href="/api/auth/kakao"
              className={`w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-medium transition-all ${
                authUrls?.kakaoConfigured 
                  ? "bg-[#FEE500] text-[#000000] hover:bg-[#F6DD00]"
                  : "bg-[#FEE500]/50 text-[#000000]/50 cursor-not-allowed"
              }`}
              onClick={(e) => {
                if (!authUrls?.kakaoConfigured) {
                  e.preventDefault();
                  setError("카카오 로그인이 아직 설정되지 않았습니다. 곧 추가될 예정입니다.");
                }
              }}
              data-testid="button-kakao-login"
            >
              <SiKakaotalk className="w-5 h-5" />
              카카오로 로그인
            </a>
          </div>
          
          <p className="text-xs text-center text-[#999999] dark:text-[#777777] mt-4">
            {authUrls?.googleConfigured || authUrls?.kakaoConfigured 
              ? "간편하게 소셜 계정으로 로그인하세요"
              : "로그인 서비스 준비 중입니다"}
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
