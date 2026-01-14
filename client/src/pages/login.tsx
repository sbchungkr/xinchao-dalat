import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { User, ArrowLeft, Crown, Loader2, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { SiGoogle, SiKakaotalk } from "react-icons/si";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface AuthUrls {
  google: string;
  kakao: string;
  googleConfigured: boolean;
  kakaoConfigured: boolean;
  emailConfigured: boolean;
}

export default function Login() {
  const [, setLocation] = useLocation();
  const { user, isLoading } = useAuth();
  const { primaryColor } = useTheme();
  const [error, setError] = useState<string | null>(null);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { data: authUrls } = useQuery<AuthUrls>({
    queryKey: ["/api/auth/urls"],
  });

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await apiRequest("POST", "/api/auth/login", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    },
    onError: async (error: any) => {
      try {
        const data = await error.json?.();
        setError(data?.error || "로그인에 실패했습니다.");
      } catch {
        setError("로그인에 실패했습니다.");
      }
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: { email: string; password: string; displayName?: string }) => {
      const response = await apiRequest("POST", "/api/auth/register", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    },
    onError: async (error: any) => {
      try {
        const data = await error.json?.();
        setError(data?.error || "회원가입에 실패했습니다.");
      } catch {
        setError("회원가입에 실패했습니다.");
      }
    },
  });

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (isRegisterMode) {
      registerMutation.mutate({ email, password, displayName: displayName || undefined });
    } else {
      loginMutation.mutate({ email, password });
    }
  };

  const isSubmitting = loginMutation.isPending || registerMutation.isPending;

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
            {isRegisterMode ? "이메일로 회원가입" : "이메일로 로그인"}
          </h3>
          
          <form onSubmit={handleEmailSubmit} className="space-y-3">
            {isRegisterMode && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
                <Input
                  type="text"
                  placeholder="닉네임 (선택)"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="pl-10 h-12 rounded-xl"
                  data-testid="input-displayname"
                />
              </div>
            )}
            
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
              <Input
                type="email"
                placeholder="이메일"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-10 h-12 rounded-xl"
                data-testid="input-email"
              />
            </div>
            
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder={isRegisterMode ? "비밀번호 (6자 이상)" : "비밀번호"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={isRegisterMode ? 6 : undefined}
                className="pl-10 pr-10 h-12 rounded-xl"
                data-testid="input-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999999] hover:text-[#666666]"
                data-testid="button-toggle-password"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-xl font-medium"
              style={{ backgroundColor: primaryColor }}
              data-testid="button-email-submit"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                isRegisterMode ? "회원가입" : "로그인"
              )}
            </Button>
          </form>
          
          <div className="mt-4 text-center">
            <button
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setError(null);
                setEmail("");
                setPassword("");
                setDisplayName("");
              }}
              className="text-sm text-[#666666] dark:text-[#BBBBBB] hover:underline"
              data-testid="button-toggle-mode"
            >
              {isRegisterMode ? "이미 계정이 있으신가요? 로그인" : "계정이 없으신가요? 회원가입"}
            </button>
          </div>
        </div>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E0E0E0] dark:border-[#404244]" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-[#F8F9FA] dark:bg-[#1A1A1A] text-[#999999] dark:text-[#777777]">
              또는
            </span>
          </div>
        </div>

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
