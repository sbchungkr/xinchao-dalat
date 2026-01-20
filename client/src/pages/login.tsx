import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Crown, Loader2, Mail, Lock, Eye, EyeOff, User, CheckCircle2, XCircle, ShieldQuestion } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { RiKakaoTalkFill } from "react-icons/ri";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import beachBackground from "@assets/image_1768813289005.png";

interface AuthUrls {
  google: string;
  kakao: string;
  googleConfigured: boolean;
  kakaoConfigured: boolean;
  emailConfigured: boolean;
}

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
  const [mode, setMode] = useState<"login" | "register" | "forgot" | "findId">("login");
  const [email, setEmail] = useState(() => {
    const saved = localStorage.getItem("savedEmail");
    return saved || "";
  });
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordRules, setShowPasswordRules] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(() => {
    return localStorage.getItem("savedEmail") !== null;
  });
  
  // Security question states
  const [securityQuestion, setSecurityQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  
  // Find ID states
  const [findIdStep, setFindIdStep] = useState<1 | 2>(1);
  const [foundSecurityQuestion, setFoundSecurityQuestion] = useState("");
  const [foundUserId, setFoundUserId] = useState("");

  const passwordValidation = validatePassword(password);
  
  // Fetch security questions list
  const { data: securityQuestionsData } = useQuery<{ questions: string[] }>({
    queryKey: ["/api/auth/security-questions"],
    enabled: mode === "register",
  });

  const { data: authUrls } = useQuery<AuthUrls>({
    queryKey: ["/api/auth/urls"],
  });

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await apiRequest("POST", "/api/auth/login", data);
      return response.json();
    },
    onSuccess: () => {
      if (rememberEmail) {
        localStorage.setItem("savedEmail", email);
      } else {
        localStorage.removeItem("savedEmail");
      }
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
    mutationFn: async (data: { email: string; password: string; displayName?: string; securityQuestion: string; securityAnswer: string }) => {
      const response = await apiRequest("POST", "/api/auth/register", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    },
    onError: async (error: Error) => {
      const message = error.message;
      if (message.includes("409")) {
        setError("이미 등록된 이메일입니다.");
      } else if (message.includes("400")) {
        // Check if it's a security question error or password error
        if (message.includes("SECURITY_QUESTION") || message.includes("보안 질문")) {
          setError("보안 질문과 답변을 입력해주세요.");
        } else {
          setError("비밀번호는 문자, 숫자, 특수문자를 포함한 10자 이상이어야 합니다.");
        }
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

  // Find ID - Legacy fallback for users without security questions
  const findIdLegacyMutation = useMutation({
    mutationFn: async (data: { displayName: string }) => {
      const response = await apiRequest("POST", "/api/auth/find-id", data);
      return response.json();
    },
    onSuccess: (data: { email?: string; requiresSecurityQuestion?: boolean; securityQuestion?: string; userId?: string }) => {
      if (data.requiresSecurityQuestion && data.securityQuestion && data.userId) {
        // User has security question, switch to step 2
        setFoundSecurityQuestion(data.securityQuestion);
        setFoundUserId(data.userId);
        setFindIdStep(2);
        setError(null);
      } else if (data.email) {
        // Legacy user without security question - show masked email directly
        setSuccessMessage(`가입된 이메일: ${data.email}`);
        setError(null);
      }
    },
    onError: () => {
      setError("해당 닉네임으로 등록된 계정을 찾을 수 없습니다.");
    },
  });

  // Find ID Step 1: Get security question (with backward compatibility)
  const findIdQuestionMutation = useMutation({
    mutationFn: async (data: { displayName: string }) => {
      const response = await apiRequest("POST", "/api/auth/find-id/question", data);
      return response.json();
    },
    onSuccess: (data: { securityQuestion: string; userId: string }) => {
      setFoundSecurityQuestion(data.securityQuestion);
      setFoundUserId(data.userId);
      setFindIdStep(2);
      setError(null);
    },
    onError: (error: Error, variables: { displayName: string }) => {
      const message = error.message;
      if (message.includes("보안 질문이 설정되지 않은") || message.includes("404")) {
        // Try legacy endpoint for users without security questions
        findIdLegacyMutation.mutate({ displayName: variables.displayName });
      } else {
        setError("해당 닉네임으로 등록된 계정을 찾을 수 없습니다.");
      }
    },
  });

  // Find ID Step 2: Verify security answer
  const findIdVerifyMutation = useMutation({
    mutationFn: async (data: { userId: string; securityAnswer: string }) => {
      const response = await apiRequest("POST", "/api/auth/find-id/verify", data);
      return response.json();
    },
    onSuccess: (data: { email: string }) => {
      setSuccessMessage(`가입된 이메일: ${data.email}`);
      setError(null);
    },
    onError: () => {
      setError("보안 질문 답변이 일치하지 않습니다.");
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

    if (mode === "findId") {
      if (findIdStep === 1) {
        findIdQuestionMutation.mutate({ displayName });
      } else {
        findIdVerifyMutation.mutate({ userId: foundUserId, securityAnswer });
      }
      return;
    }
    
    if (mode === "register") {
      if (!passwordValidation.isValid) {
        setError("비밀번호는 문자, 숫자, 특수문자를 포함한 10자 이상이어야 합니다.");
        return;
      }
      if (!securityQuestion || !securityAnswer) {
        setError("보안 질문과 답변을 입력해주세요.");
        return;
      }
      registerMutation.mutate({ 
        email, 
        password, 
        displayName: displayName || undefined,
        securityQuestion,
        securityAnswer
      });
    } else {
      loginMutation.mutate({ email, password });
    }
  };

  const isSubmitting = loginMutation.isPending || registerMutation.isPending || forgotPasswordMutation.isPending || findIdQuestionMutation.isPending || findIdVerifyMutation.isPending || findIdLegacyMutation.isPending;

  const switchMode = (newMode: "login" | "register" | "forgot" | "findId") => {
    setMode(newMode);
    setError(null);
    setSuccessMessage(null);
    setEmail("");
    setPassword("");
    setDisplayName("");
    setShowPasswordRules(false);
    setSecurityQuestion("");
    setSecurityAnswer("");
    setFindIdStep(1);
    setFoundSecurityQuestion("");
    setFoundUserId("");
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
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A]">
      {/* Hero Section with Overlapping Card */}
      <div className="relative">
        {/* Background Image */}
        <div className="relative h-80 overflow-hidden">
          <img 
            src={beachBackground} 
            alt="다낭 해변" 
            className="w-full h-full object-cover"
          />
          {/* Natural gradient fade to white/dark background */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#F8F9FA] dark:from-[#1A1A1A] via-[#F8F9FA]/80 dark:via-[#1A1A1A]/80 to-transparent" />
          
          {/* Back Button */}
          <div className="absolute top-0 left-0 z-10 px-4 pt-8">
            <button
              onClick={() => setLocation("/settings")}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
          </div>
          
          {/* Title - Centered */}
          <div className="absolute top-0 left-0 right-0 z-10 pt-8 text-center">
            <h2 className="text-3xl font-bold text-white">XinChao DaNang</h2>
            <p className="text-sm text-white/90 mt-1">다낭 여행의 모든 것을 한 곳에서</p>
          </div>
        </div>

        {/* Overlapping Login Card */}
        <div className="relative -mt-12 px-4 pb-6">
          <div className="max-w-lg mx-auto">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-3">
                <p className="text-red-600 dark:text-red-400 text-sm text-center">{error}</p>
              </div>
            )}

            {successMessage && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3 mb-3">
                <p className="text-green-600 dark:text-green-400 text-sm text-center">{successMessage}</p>
              </div>
            )}

            {/* Combined Login Card */}
            <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-lg p-5">
              {/* Email Form - Now First */}
              <form onSubmit={handleEmailSubmit} className="space-y-2.5">
                {mode === "findId" && findIdStep === 1 && (
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
                    <Input
                      type="text"
                      placeholder="가입 시 등록한 닉네임"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      required
                      className="pl-10 h-11 rounded-xl"
                      data-testid="input-displayname-find"
                    />
                  </div>
                )}

                {mode === "findId" && findIdStep === 2 && (
                  <>
                    <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-xl p-3 mb-2">
                      <div className="flex items-center gap-2 mb-2">
                        <ShieldQuestion className="w-5 h-5 text-[#666666] dark:text-[#AAAAAA]" />
                        <span className="text-sm font-medium text-[#666666] dark:text-[#AAAAAA]">보안 질문</span>
                      </div>
                      <p className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{foundSecurityQuestion}</p>
                    </div>
                    <div className="relative">
                      <Input
                        type="text"
                        placeholder="보안 질문 답변 입력"
                        value={securityAnswer}
                        onChange={(e) => setSecurityAnswer(e.target.value)}
                        required
                        className="h-11 rounded-xl"
                        data-testid="input-security-answer-find"
                      />
                    </div>
                  </>
                )}

                {mode !== "findId" && (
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
                )}
                
                {(mode === "login" || mode === "register") && (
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

                    {/* Security Question for Registration */}
                    <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-xl p-3 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <ShieldQuestion className="w-4 h-4 text-[#666666] dark:text-[#AAAAAA]" />
                        <span className="text-xs font-medium text-[#666666] dark:text-[#AAAAAA]">보안 질문 (아이디 찾기용)</span>
                      </div>
                      <Select value={securityQuestion} onValueChange={setSecurityQuestion}>
                        <SelectTrigger className="h-10 rounded-lg" data-testid="select-security-question">
                          <SelectValue placeholder="보안 질문 선택" />
                        </SelectTrigger>
                        <SelectContent>
                          {securityQuestionsData?.questions.map((question, index) => (
                            <SelectItem key={index} value={question}>
                              {question}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        type="text"
                        placeholder="보안 질문 답변"
                        value={securityAnswer}
                        onChange={(e) => setSecurityAnswer(e.target.value)}
                        className="h-10 rounded-lg"
                        data-testid="input-security-answer"
                      />
                    </div>
                  </>
                )}
                
                <Button
                  type="submit"
                  disabled={isSubmitting || (mode === "register" && !passwordValidation.isValid && password.length > 0) || (mode === "register" && (!securityQuestion || !securityAnswer))}
                  className="w-full h-12 rounded-xl font-bold text-lg border-0 shadow-none"
                  style={{ backgroundColor: primaryColor }}
                  data-testid="button-email-submit"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : mode === "register" ? (
                    "회원가입"
                  ) : mode === "forgot" ? (
                    "비밀번호 재설정 링크 발송"
                  ) : mode === "findId" ? (
                    findIdStep === 1 ? "보안 질문 확인" : "아이디 확인"
                  ) : (
                    "로그인"
                  )}
                </Button>

                {/* Remember Email Checkbox - Only in login mode */}
                {mode === "login" && (
                  <div className="flex items-center gap-2 pt-1">
                    <Checkbox
                      id="remember-email"
                      checked={rememberEmail}
                      onCheckedChange={(checked) => setRememberEmail(checked === true)}
                      data-testid="checkbox-remember-email"
                    />
                    <label
                      htmlFor="remember-email"
                      className="text-sm text-[#666666] dark:text-[#BBBBBB] cursor-pointer"
                    >
                      아이디 저장
                    </label>
                  </div>
                )}
              </form>

              {/* Mode Switch Links */}
              <div className="mt-4 flex items-center justify-center text-sm text-[#666666] dark:text-[#BBBBBB]">
                {mode === "login" && (
                  <>
                    <button
                      onClick={() => switchMode("findId")}
                      className="hover:underline"
                      data-testid="button-find-id"
                    >
                      아이디찾기
                    </button>
                    <span className="mx-2 text-[#D0D0D0] dark:text-[#555555]">|</span>
                    <button
                      onClick={() => switchMode("forgot")}
                      className="hover:underline"
                      data-testid="button-forgot-password"
                    >
                      비밀번호찾기
                    </button>
                    <span className="mx-2 text-[#D0D0D0] dark:text-[#555555]">|</span>
                    <button
                      onClick={() => switchMode("register")}
                      className="hover:underline"
                      data-testid="button-toggle-mode"
                    >
                      회원가입
                    </button>
                  </>
                )}
                {(mode === "register" || mode === "forgot" || mode === "findId") && (
                  <button
                    onClick={() => switchMode("login")}
                    className="hover:underline"
                    data-testid="button-back-to-login"
                  >
                    로그인으로 돌아가기
                  </button>
                )}
              </div>

              {/* Social Login Buttons - Now After Email Form */}
              {mode === "login" && (
                <>
                  {/* Divider */}
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-[#E0E0E0] dark:border-[#404244]" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-white dark:bg-[#2A2C2E] text-[#999999] dark:text-[#777777]">
                        또는
                      </span>
                    </div>
                  </div>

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
                          setError("카카오 로그인이 아직 설정되지 않았습니다.");
                        }
                      }}
                      data-testid="button-kakao-login"
                    >
                      <RiKakaoTalkFill className="w-5 h-5" />
                      카카오로 로그인
                    </a>
                  </div>
                </>
              )}
            </div>

            {/* Benefits Card - Only show in login mode */}
            {mode === "login" && (
              <>
                <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-lg p-5 mt-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${primaryColor}20` }}
                    >
                      <Crown className="w-5 h-5" style={{ color: primaryColor }} />
                    </div>
                    <h4 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                      회원 혜택
                    </h4>
                  </div>
                  <div className="text-sm text-[#666666] dark:text-[#BBBBBB] space-y-1 pl-0">
                    <p>나만의 여행 리스트 저장</p>
                    <p>프리미엄 정보 제공</p>
                    <p>일정표 및 각종 소통카드 제공</p>
                    <p>로컬사람들만 아는 시크릿 명소정보 제공</p>
                    <p>커뮤니티 참여</p>
                  </div>
                </div>

                {/* Terms and Privacy - Below benefits card */}
                <div className="text-center" style={{ marginTop: '5px' }}>
                  <p className="text-xs text-[#333333] dark:text-[#CCCCCC]">
                    로그인 시{" "}
                    <button
                      onClick={() => setLocation("/terms")}
                      className="underline font-medium hover:text-[#000000] dark:hover:text-[#FFFFFF]"
                      data-testid="link-terms"
                    >
                      이용약관
                    </button>
                    {" "}및{" "}
                    <button
                      onClick={() => setLocation("/privacy")}
                      className="underline font-medium hover:text-[#000000] dark:hover:text-[#FFFFFF]"
                      data-testid="link-privacy"
                    >
                      개인정보처리방침
                    </button>
                    에 동의하게 됩니다.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
