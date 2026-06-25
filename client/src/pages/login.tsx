import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, User, XCircle } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import dalatBackground from "@assets/image_1768813289005.png";

interface AuthUrls {
  google: string;
  googleConfigured: boolean;
  emailConfigured: boolean;
}

type LoginMode = "login" | "register" | "forgot" | "findId";

const passwordRules = (password: string) => ({
  minLength: password.length >= 10,
  hasLetter: /[a-zA-Z]/.test(password),
  hasNumber: /[0-9]/.test(password),
  hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
});

function parseApiError(error: Error, fallback: string) {
  const message = error.message || "";
  const jsonStart = message.indexOf("{");
  if (jsonStart >= 0) {
    try {
      const parsed = JSON.parse(message.slice(jsonStart));
      if (parsed?.error) return parsed.error;
    } catch {
      // Fall through to fallback.
    }
  }
  return fallback;
}

export default function Login() {
  const [, setLocation] = useLocation();
  const { user, isLoading } = useAuth();
  const { primaryColor } = useTheme();
  const [mode, setMode] = useState<LoginMode>("login");
  const [email, setEmail] = useState(() => localStorage.getItem("savedEmail") || "");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [rememberEmail, setRememberEmail] = useState(() => localStorage.getItem("savedEmail") !== null);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordRules, setShowPasswordRules] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const rules = passwordRules(password);
  const isPasswordValid = rules.minLength && rules.hasLetter && rules.hasNumber && rules.hasSpecial;

  const { data: authUrls } = useQuery<AuthUrls>({
    queryKey: ["/api/auth/urls"],
  });

  const onAuthSuccess = (data?: { user?: unknown }) => {
    if (rememberEmail) {
      localStorage.setItem("savedEmail", email);
    } else {
      localStorage.removeItem("savedEmail");
    }
    if (data?.user) {
      queryClient.setQueryData(["/api/auth/me"], { user: data.user, isAuthenticated: true });
      queryClient.setQueryData(["/api/auth/user"], { user: data.user, isAuthenticated: true });
    }
    queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    setLocation("/");
  };

  const loginMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/login", { email, password });
      return response.json();
    },
    onSuccess: onAuthSuccess,
    onError: (err: Error) => setError(parseApiError(err, "이메일 또는 비밀번호가 올바르지 않습니다.")),
  });

  const registerMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/register", {
        email,
        password,
        displayName,
      });
      return response.json();
    },
    onSuccess: onAuthSuccess,
    onError: (err: Error) => setError(parseApiError(err, "회원가입에 실패했습니다. 입력 정보를 확인해주세요.")),
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/forgot-password", { email });
      return response.json();
    },
    onSuccess: () => {
      setError(null);
      setSuccessMessage("비밀번호 재설정 링크를 이메일로 보냈습니다.");
    },
    onError: (err: Error) => setError(parseApiError(err, "비밀번호 재설정 요청에 실패했습니다.")),
  });

  const findIdMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/find-id", { displayName });
      return response.json() as Promise<{ email: string }>;
    },
    onSuccess: (data) => {
      setError(null);
      setSuccessMessage(`가입된 이메일: ${data.email}`);
    },
    onError: (err: Error) => setError(parseApiError(err, "해당 이름 또는 별명으로 가입된 계정을 찾을 수 없습니다.")),
  });

  const isSubmitting =
    loginMutation.isPending ||
    registerMutation.isPending ||
    forgotPasswordMutation.isPending ||
    findIdMutation.isPending;

  const switchMode = (nextMode: LoginMode) => {
    setMode(nextMode);
    setError(null);
    setSuccessMessage(null);
    setPassword("");
    setDisplayName("");
    setShowPasswordRules(false);
  };

  const submitEmailForm = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (mode === "forgot") {
      forgotPasswordMutation.mutate();
      return;
    }

    if (mode === "findId") {
      if (!displayName.trim()) {
        setError("이름 또는 별명을 입력해주세요.");
        return;
      }
      findIdMutation.mutate();
      return;
    }

    if (mode === "register") {
      if (!displayName.trim()) {
        setError("이름 또는 별명을 입력해주세요.");
        return;
      }
      if (!isPasswordValid) {
        setError("비밀번호는 10자 이상이며 영문, 숫자, 특수문자를 포함해야 합니다.");
        return;
      }
      registerMutation.mutate();
      return;
    }

    loginMutation.mutate();
  };

  useEffect(() => {
    if (user?.id && !isLoading) {
      setLocation("/settings");
    }
  }, [user, isLoading, setLocation]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "register") setMode("register");

    const errorParam = params.get("error");
    if (!errorParam) return;

    if (errorParam === "invalid_state") {
      setError("로그인 요청이 만료되었습니다. 다시 시도해주세요.");
    } else if (errorParam === "no_code" || errorParam === "auth_failed") {
      setError("구글 로그인 중 오류가 발생했습니다. 다시 시도해주세요.");
    } else {
      setError("로그인에 실패했습니다. 다시 시도해주세요.");
    }
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: primaryColor }} />
      </div>
    );
  }

  const title =
    mode === "register" ? "회원가입" : mode === "forgot" ? "비밀번호 찾기" : mode === "findId" ? "이메일 찾기" : "로그인";

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A]">
      <div className="relative h-72 overflow-hidden">
        <img src={dalatBackground} alt="달랏 여행" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/35" />
        <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#F8F9FA] dark:from-[#1A1A1A] to-transparent" />

        <button
          onClick={() => setLocation("/settings")}
          className="absolute top-8 left-4 w-10 h-10 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>

        <div className="absolute top-9 left-0 right-0 text-center">
          <h1 className="text-3xl font-bold text-white">XinChao Dalat</h1>
          <p className="text-sm text-white/90 mt-1">내 여행 정보를 안전하게 저장하세요</p>
        </div>
      </div>

      <main className="relative -mt-10 px-4 pb-10">
        <section className="max-w-lg mx-auto bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-lg p-5">
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{title}</h2>
            <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">
              이메일 계정 또는 구글 계정으로 이용할 수 있습니다.
            </p>
          </div>

          {error && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="mb-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300">
              {successMessage}
            </div>
          )}

          <form onSubmit={submitEmailForm} className="space-y-3">
            {mode === "findId" ? (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
                <Input
                  type="text"
                  placeholder="가입할 때 입력한 이름 또는 별명"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  className="pl-10 h-12 rounded-xl"
                  required
                  data-testid="input-displayname-find"
                />
              </div>
            ) : (
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
                <Input
                  type="email"
                  placeholder="이메일"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="pl-10 h-12 rounded-xl"
                  required
                  data-testid="input-email"
                />
              </div>
            )}

            {(mode === "login" || mode === "register") && (
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder={mode === "register" ? "비밀번호 (10자 이상)" : "비밀번호"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  onFocus={() => mode === "register" && setShowPasswordRules(true)}
                  className="pl-10 pr-10 h-12 rounded-xl"
                  required
                  data-testid="input-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999999] hover:text-[#666666]"
                  data-testid="button-toggle-password"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            )}

            {mode === "register" && showPasswordRules && password && (
              <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#1A1A1A] p-3 space-y-1.5">
                {[
                  [rules.minLength, "10자 이상"],
                  [rules.hasLetter, "영문 포함"],
                  [rules.hasNumber, "숫자 포함"],
                  [rules.hasSpecial, "특수문자 포함"],
                ].map(([passed, label]) => (
                  <div key={String(label)} className="flex items-center gap-2 text-xs">
                    {passed ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-400" />}
                    <span className={passed ? "text-green-600 dark:text-green-400" : "text-[#666666] dark:text-[#AAAAAA]"}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {mode === "register" && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
                <Input
                  type="text"
                  placeholder="이름 또는 별명"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  className="pl-10 h-12 rounded-xl"
                  required
                  data-testid="input-displayname"
                />
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-xl font-bold text-base border-0"
              style={{ backgroundColor: primaryColor }}
              data-testid="button-email-submit"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : title}
            </Button>

            {mode === "login" && (
              <div className="flex items-center gap-2 pt-1">
                <Checkbox
                  id="remember-email"
                  checked={rememberEmail}
                  onCheckedChange={(checked) => setRememberEmail(checked === true)}
                  data-testid="checkbox-remember-email"
                />
                <label htmlFor="remember-email" className="text-sm text-[#666666] dark:text-[#BBBBBB] cursor-pointer">
                  이메일 저장
                </label>
              </div>
            )}
          </form>

          <div className="mt-4 flex items-center justify-center text-sm text-[#666666] dark:text-[#BBBBBB]">
            {mode === "login" ? (
              <>
                <button onClick={() => switchMode("findId")} className="hover:underline" data-testid="button-find-id">
                  이메일 찾기
                </button>
                <span className="mx-2 text-[#D0D0D0] dark:text-[#555555]">|</span>
                <button onClick={() => switchMode("forgot")} className="hover:underline" data-testid="button-forgot-password">
                  비밀번호 찾기
                </button>
                <span className="mx-2 text-[#D0D0D0] dark:text-[#555555]">|</span>
                <button onClick={() => switchMode("register")} className="hover:underline" data-testid="button-toggle-mode">
                  회원가입
                </button>
              </>
            ) : (
              <button onClick={() => switchMode("login")} className="hover:underline" data-testid="button-back-to-login">
                로그인으로 돌아가기
              </button>
            )}
          </div>

          {mode === "login" && (
            <>
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E0E0E0] dark:border-[#404244]" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white dark:bg-[#2A2C2E] text-[#999999] dark:text-[#777777]">또는</span>
                </div>
              </div>

              <a
                href="/api/auth/google"
                className={`w-full flex items-center justify-center gap-3 py-3 rounded-xl font-medium transition-all ${
                  authUrls?.googleConfigured
                    ? "bg-white dark:bg-[#3C3F41] border-2 border-[#E0E0E0] dark:border-[#505254] text-[#1A1A1A] dark:text-[#ECEDEE] hover:bg-[#F5F5F5] dark:hover:bg-[#4A4D4F]"
                    : "bg-gray-100 dark:bg-[#3C3F41] text-gray-400 dark:text-gray-500 cursor-not-allowed"
                }`}
                onClick={(event) => {
                  if (!authUrls?.googleConfigured) {
                    event.preventDefault();
                    setError("Google 로그인을 사용하려면 GOOGLE_CLIENT_ID와 GOOGLE_CLIENT_SECRET 설정이 필요합니다.");
                  }
                }}
                data-testid="button-google-login"
              >
                <FcGoogle className="w-5 h-5" />
                Google로 로그인
              </a>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
