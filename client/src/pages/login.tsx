import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Crown, Loader2, Mail, Lock, Eye, EyeOff, User, KeyRound, CheckCircle2, XCircle } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { RiKakaoTalkFill } from "react-icons/ri";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import beachBackground from "@assets/pngtree-summer-sea-beach-waves-sunset-coconut-tree-background-_1768810514373.jpg";

interface AuthUrls {
  google: string;
  kakao: string;
  googleConfigured: boolean;
  kakaoConfigured: boolean;
  emailConfigured: boolean;
}

// Password validation rules
const validatePassword = (password: string) => {
  const rules = {
    minLength: password.length >= 10,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
  
  return {
    rules,
    isValid: rules.minLength && rules.hasLetter && rules.hasNumber && rules.hasSpecial,
  };
};

export default function Login() {
  const [, setLocation] = useLocation();
  const { user, isLoading } = useAuth();
  const { primaryColor } = useTheme();
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordRules, setShowPasswordRules] = useState(false);

  const passwordValidation = validatePassword(password);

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
    onError: (error: Error) => {
      const message = error.message;
      if (message.includes("401")) {
        setError("이메일 또는 비밀번호가 올바르지 않습니다.");
      } else {
        setError("로그인에 실패했습니다. 다시 시도해주세요.");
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
    onError: (error: Error) => {
      const message = error.message;
      if (message.includes("409")) {
        setError("이미 등록된 이메일입니다.");
      } else if (message.includes("400")) {
        setError("비밀번호는 문자, 숫자, 특수문자를 포함한 10자 이상이어야 합니다.");
      } else {
        setError("회원가입에 실패했습니다. 다시 시도해주세요.");
      }
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: async (data: { email: string }) => {
      const response = await apiRequest("POST", "/api/auth/forgot-password", data);
      return response.json();
    },
    onSuccess: () => {
      setSuccessMessage("비밀번호 재설정 링크가 이메일로 발송되었습니다.");
      setError(null);
    },
    onError: () => {
      setError("비밀번호 재설정 요청에 실패했습니다. 이메일 주소를 확인해주세요.");
    },
  });

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    
    if (mode === "forgot") {
      forgotPasswordMutation.mutate({ email });
      return;
    }
    
    if (mode === "register") {
      if (!passwordValidation.isValid) {
        setError("비밀번호는 문자, 숫자, 특수문자를 포함한 10자 이상이어야 합니다.");
        return;
      }
      registerMutation.mutate({ email, password, displayName: displayName || undefined });
    } else {
      loginMutation.mutate({ email, password });
    }
  };

  const isSubmitting = loginMutation.isPending || registerMutation.isPending || forgotPasswordMutation.isPending;

  const switchMode = (newMode: "login" | "register" | "forgot") => {
    setMode(newMode);
    setError(null);
    setSuccessMessage(null);
    setEmail("");
    setPassword("");
    setDisplayName("");
    setShowPasswordRules(false);
  };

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
            {mode === "forgot" ? "비밀번호 찾기" : "로그인"}
          </h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="px-4 py-6 max-w-lg mx-auto">
        {/* Hero Banner with Beach Image */}
        <div className="relative rounded-2xl overflow-hidden mb-4 h-40">
          <img 
            src={beachBackground} 
            alt="다낭 해변" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h2 className="text-2xl font-bold mb-1">XinChao DaNang</h2>
            <p className="text-sm text-white/90">로그인하여 더 많은 기능을 이용하세요</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-4">
            <p className="text-red-600 dark:text-red-400 text-sm text-center">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 mb-4">
            <p className="text-green-600 dark:text-green-400 text-sm text-center">{successMessage}</p>
          </div>
        )}

        {/* Email Login Card */}
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_8px_rgba(0,0,0,0.08)] p-5 mb-3">
          <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 text-center">
            {mode === "register" ? "이메일로 회원가입" : mode === "forgot" ? "비밀번호 찾기" : "이메일로 로그인"}
          </h3>
          
          <form onSubmit={handleEmailSubmit} className="space-y-2.5">
            {mode === "register" && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
                <Input
                  type="text"
                  placeholder="닉네임 (선택)"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="pl-10 h-11 rounded-xl"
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
                className="pl-10 h-11 rounded-xl"
                data-testid="input-email"
              />
            </div>
            
            {mode !== "forgot" && (
              <>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder={mode === "register" ? "비밀번호 (10자 이상)" : "비밀번호"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => mode === "register" && setShowPasswordRules(true)}
                    required
                    className="pl-10 pr-10 h-11 rounded-xl"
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

                {/* Password Rules (only for register mode) */}
                {mode === "register" && showPasswordRules && password.length > 0 && (
                  <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-xl p-3 space-y-1.5">
                    <p className="text-xs font-medium text-[#666666] dark:text-[#AAAAAA] mb-2">비밀번호 조건:</p>
                    <div className="flex items-center gap-2">
                      {passwordValidation.rules.minLength ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                      <span className={`text-xs ${passwordValidation.rules.minLength ? "text-green-600 dark:text-green-400" : "text-[#666666] dark:text-[#AAAAAA]"}`}>
                        10자 이상
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {passwordValidation.rules.hasLetter ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                      <span className={`text-xs ${passwordValidation.rules.hasLetter ? "text-green-600 dark:text-green-400" : "text-[#666666] dark:text-[#AAAAAA]"}`}>
                        영문자 포함
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {passwordValidation.rules.hasNumber ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                      <span className={`text-xs ${passwordValidation.rules.hasNumber ? "text-green-600 dark:text-green-400" : "text-[#666666] dark:text-[#AAAAAA]"}`}>
                        숫자 포함
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {passwordValidation.rules.hasSpecial ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                      <span className={`text-xs ${passwordValidation.rules.hasSpecial ? "text-green-600 dark:text-green-400" : "text-[#666666] dark:text-[#AAAAAA]"}`}>
                        특수문자 포함 (!@#$%^&* 등)
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
            
            <Button
              type="submit"
              disabled={isSubmitting || (mode === "register" && !passwordValidation.isValid && password.length > 0)}
              className="w-full h-11 rounded-xl font-medium"
              style={{ backgroundColor: primaryColor }}
              data-testid="button-email-submit"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : mode === "register" ? (
                "회원가입"
              ) : mode === "forgot" ? (
                "비밀번호 재설정 링크 발송"
              ) : (
                "로그인"
              )}
            </Button>
          </form>
          
          <div className="mt-3 text-center space-y-1.5">
            {mode === "login" && (
              <>
                <button
                  onClick={() => switchMode("forgot")}
                  className="text-sm text-[#666666] dark:text-[#BBBBBB] hover:underline flex items-center justify-center gap-1 mx-auto"
                  data-testid="button-forgot-password"
                >
                  <KeyRound className="w-4 h-4" />
                  비밀번호를 잊으셨나요?
                </button>
                <button
                  onClick={() => switchMode("register")}
                  className="text-sm text-[#666666] dark:text-[#BBBBBB] hover:underline block mx-auto"
                  data-testid="button-toggle-mode"
                >
                  계정이 없으신가요? 회원가입
                </button>
              </>
            )}
            {mode === "register" && (
              <button
                onClick={() => switchMode("login")}
                className="text-sm text-[#666666] dark:text-[#BBBBBB] hover:underline"
                data-testid="button-toggle-mode"
              >
                이미 계정이 있으신가요? 로그인
              </button>
            )}
            {mode === "forgot" && (
              <button
                onClick={() => switchMode("login")}
                className="text-sm text-[#666666] dark:text-[#BBBBBB] hover:underline"
                data-testid="button-back-to-login"
              >
                로그인으로 돌아가기
              </button>
            )}
          </div>
        </div>

        {mode !== "forgot" && (
          <>
            {/* Divider */}
            <div className="relative my-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E0E0E0] dark:border-[#404244]" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-[#F8F9FA] dark:bg-[#1A1A1A] text-[#999999] dark:text-[#777777]">
                  또는
                </span>
              </div>
            </div>

            {/* Social Login Card */}
            <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_8px_rgba(0,0,0,0.08)] p-5 mb-3">
              <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 text-center">
                소셜 로그인
              </h3>
              
              <div className="space-y-2.5">
                <a
                  href="/api/auth/google"
                  className={`w-full flex items-center justify-center gap-3 py-3 rounded-xl font-medium transition-all ${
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
                  <FcGoogle className="w-5 h-5" />
                  Google로 로그인
                </a>

                <a
                  href="/api/auth/kakao"
                  className={`w-full flex items-center justify-center gap-3 py-3 rounded-xl font-medium transition-all ${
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
                  <RiKakaoTalkFill className="w-5 h-5" />
                  카카오로 로그인
                </a>
              </div>
            </div>

            {/* Benefits Card */}
            <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_8px_rgba(0,0,0,0.08)] p-5">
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
                  <ul className="text-sm text-[#666666] dark:text-[#BBBBBB] space-y-0.5">
                    <li>• 무제한 쿠폰 발급</li>
                    <li>• 나만의 여행 리스트 저장</li>
                    <li>• 실시간 환율 알림</li>
                    <li>• 커뮤니티 참여</li>
                  </ul>
                </div>
              </div>
            </div>
          </>
        )}

        <p className="text-xs text-center text-[#999999] dark:text-[#777777] mt-4">
          로그인 시 <span className="underline">이용약관</span> 및{" "}
          <span className="underline">개인정보처리방침</span>에 동의하게 됩니다.
        </p>
      </main>
    </div>
  );
}
