import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Lock, Eye, EyeOff, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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

export default function ResetPassword() {
  const [, setLocation] = useLocation();
  const { primaryColor } = useTheme();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get("token");

  const passwordValidation = validatePassword(password);

  const resetMutation = useMutation({
    mutationFn: async (data: { token: string; password: string }) => {
      const response = await apiRequest("POST", "/api/auth/reset-password", data);
      return response.json();
    },
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => setLocation("/login"), 3000);
    },
    onError: (error: Error) => {
      if (error.message.includes("400")) {
        setError("유효하지 않거나 만료된 재설정 링크입니다.");
      } else {
        setError("비밀번호 변경에 실패했습니다. 다시 시도해주세요.");
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!passwordValidation.isValid) {
      setError("비밀번호 조건을 충족해주세요.");
      return;
    }

    if (password !== confirmPassword) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }

    if (!token) {
      setError("유효하지 않은 재설정 링크입니다.");
      return;
    }

    resetMutation.mutate({ token, password });
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] flex items-center justify-center p-4">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-lg p-6 max-w-md w-full text-center">
          <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-4">
            유효하지 않은 링크
          </h2>
          <p className="text-[#666666] dark:text-[#BBBBBB] mb-4">
            비밀번호 재설정 링크가 유효하지 않습니다.
          </p>
          <Button
            onClick={() => setLocation("/login")}
            style={{ backgroundColor: primaryColor }}
            className="w-full"
          >
            로그인으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] flex items-center justify-center p-4">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-lg p-6 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">
            비밀번호 변경 완료
          </h2>
          <p className="text-[#666666] dark:text-[#BBBBBB]">
            잠시 후 로그인 페이지로 이동합니다...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A]">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#2A2C2E]/80 backdrop-blur-xl border-b border-[#E0E0E0]/50 dark:border-[#404244]/50">
        <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
          <button
            onClick={() => setLocation("/login")}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 text-[#1A1A1A] dark:text-[#ECEDEE]" />
          </button>
          <h1 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
            비밀번호 재설정
          </h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="px-4 py-8 max-w-lg mx-auto">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2 text-center">
            새 비밀번호 설정
          </h2>
          <p className="text-[#666666] dark:text-[#BBBBBB] text-sm text-center mb-6">
            새로운 비밀번호를 입력해주세요.
          </p>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-4">
              <p className="text-red-600 dark:text-red-400 text-sm text-center">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="새 비밀번호"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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

            {password.length > 0 && (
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
                    특수문자 포함
                  </span>
                </div>
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="비밀번호 확인"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="pl-10 h-12 rounded-xl"
                data-testid="input-password-confirm"
              />
            </div>

            {confirmPassword.length > 0 && password !== confirmPassword && (
              <p className="text-red-500 text-xs">비밀번호가 일치하지 않습니다.</p>
            )}

            <Button
              type="submit"
              disabled={resetMutation.isPending || !passwordValidation.isValid || password !== confirmPassword}
              className="w-full h-12 rounded-xl font-medium"
              style={{ backgroundColor: primaryColor }}
              data-testid="button-submit"
            >
              {resetMutation.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "비밀번호 변경"
              )}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
