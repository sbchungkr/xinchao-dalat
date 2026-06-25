import { useEffect, useState } from "react";
import { X, Crown, Mail } from "lucide-react";
import { SiGoogle } from "react-icons/si";
import { useTheme } from "@/components/theme-provider";
import { useQuery } from "@tanstack/react-query";

interface AuthUrls {
  google: string;
  googleConfigured: boolean;
  emailConfigured: boolean;
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

export function LoginModal({ isOpen, onClose, message }: LoginModalProps) {
  const { primaryColor } = useTheme();
  const [error, setError] = useState<string | null>(null);

  const { data: authUrls } = useQuery<AuthUrls>({
    queryKey: ["/api/auth/urls"],
    enabled: isOpen,
  });

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
      data-testid="modal-login-overlay"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      <div
        className="relative bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
        onClick={(event) => event.stopPropagation()}
        data-testid="modal-login-content"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
          data-testid="button-close-modal"
        >
          <X className="w-5 h-5 text-[#666666] dark:text-[#BBBBBB]" />
        </button>

        <div className="p-6 pt-12">
          <div className="text-center mb-6">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3"
              style={{ backgroundColor: `${primaryColor}20` }}
            >
              <Crown className="w-8 h-8" style={{ color: primaryColor }} />
            </div>
            <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">
              로그인이 필요합니다
            </h2>
            <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
              {message || "이 기능을 이용하려면 먼저 로그인해주세요."}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-4">
              <p className="text-red-600 dark:text-red-400 text-sm text-center">{error}</p>
            </div>
          )}

          <div className="space-y-3">
            <a
              href="/login"
              className="w-full flex items-center justify-center gap-3 py-3 rounded-xl font-medium text-white transition-all"
              style={{ backgroundColor: primaryColor }}
              data-testid="button-modal-email-login"
            >
              <Mail className="w-5 h-5" />
              이메일로 로그인
            </a>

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
                  setError("Google 로그인을 사용하려면 먼저 Google OAuth 환경변수를 설정해주세요.");
                }
              }}
              data-testid="button-modal-google-login"
            >
              <SiGoogle className="w-5 h-5 text-[#4285F4]" />
              Google로 로그인
            </a>
          </div>

          <p className="text-xs text-center text-[#999999] dark:text-[#777777] mt-4">
            로그인하면 저장목록, 체크리스트, 예약 등 개인화 기능을 사용할 수 있습니다.
          </p>
        </div>
      </div>
    </div>
  );
}
