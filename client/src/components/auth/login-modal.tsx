import { useState } from "react";
import { LogOut, Mail, Settings, UserCircle, X } from "lucide-react";
import { SiGoogle } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [isLoading, setIsLoading] = useState<"google" | null>(null);

  if (!isOpen) return null;

  const handleGoogleLogin = () => {
    setIsLoading("google");
    window.location.href = "/api/auth/google";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-background rounded-lg p-6 w-[90%] max-w-md mx-4 shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted transition-colors"
          data-testid="button-close-login"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-xl font-bold mb-2">로그인</h2>
          <p className="text-sm text-muted-foreground">
            이메일 또는 Google 계정으로 로그인하세요.
          </p>
        </div>

        <div className="space-y-3">
          <Button
            className="w-full h-12"
            onClick={() => {
              window.location.href = "/login";
            }}
            data-testid="button-email-login"
          >
            <Mail className="w-5 h-5 mr-2" />
            이메일로 로그인
          </Button>

          <Button
            variant="outline"
            className="w-full h-12"
            onClick={handleGoogleLogin}
            disabled={isLoading !== null}
            data-testid="button-google-login"
          >
            {isLoading === "google" ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full" />
                연결 중...
              </span>
            ) : (
              <span className="flex items-center gap-3">
                <SiGoogle className="w-5 h-5 text-[#4285F4]" />
                Google로 계속하기
              </span>
            )}
          </Button>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          로그인하면 서비스 이용약관과 개인정보처리방침에 동의한 것으로 간주됩니다.
        </p>
      </div>
    </div>
  );
}

export function UserMenu() {
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  if (isLoading) {
    return <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />;
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    setShowMenu(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 p-1 rounded-full hover:bg-muted transition-colors"
        data-testid="button-user-menu"
      >
        {user.profileImage ? (
          <img
            src={user.profileImage}
            alt={user.displayName || "사용자"}
            className="w-8 h-8 rounded-full object-cover"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-medium">
            {(user.displayName || user.email || "U")[0].toUpperCase()}
          </div>
        )}
      </button>

      {showMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
          <div className="absolute right-0 top-full mt-2 w-52 bg-background rounded-lg shadow-lg border z-50 overflow-hidden">
            <div className="px-4 py-3 border-b">
              <p className="font-medium text-sm truncate">{user.displayName || "사용자"}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              <div className="mt-1">
                <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                  {user.tier === "premium" ? "프리미엄" : "무료"}
                </span>
              </div>
            </div>

            <a
              href="/settings"
              className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-muted transition-colors"
              data-testid="link-settings"
            >
              <Settings className="w-4 h-4" />
              설정
            </a>

            <a
              href="/my-list"
              className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-muted transition-colors"
              data-testid="link-my-list"
            >
              <UserCircle className="w-4 h-4" />
              내 목록
            </a>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-muted transition-colors"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
              로그아웃
            </button>
          </div>
        </>
      )}
    </div>
  );
}
