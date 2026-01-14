import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [isLoading, setIsLoading] = useState<"google" | "kakao" | null>(null);

  if (!isOpen) return null;

  const handleGoogleLogin = () => {
    setIsLoading("google");
    window.location.href = "/api/auth/google";
  };

  const handleKakaoLogin = () => {
    setIsLoading("kakao");
    window.location.href = "/api/auth/kakao";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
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
            소셜 계정으로 간편하게 로그인하세요
          </p>
        </div>

        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full h-12 relative"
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
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Google로 계속하기
              </span>
            )}
          </Button>

          <Button
            variant="outline"
            className="w-full h-12 bg-[#FEE500] hover:bg-[#FDD835] text-[#3C1E1E] border-[#FEE500]"
            onClick={handleKakaoLogin}
            disabled={isLoading !== null}
            data-testid="button-kakao-login"
          >
            {isLoading === "kakao" ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full" />
                연결 중...
              </span>
            ) : (
              <span className="flex items-center gap-3">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#3C1E1E">
                  <path d="M12 3C6.477 3 2 6.463 2 10.691c0 2.749 1.833 5.16 4.574 6.53-.153.523-.987 3.372-1.02 3.578 0 0-.02.169.089.234.109.066.237.015.237.015.313-.044 3.626-2.381 4.195-2.79.617.087 1.256.133 1.925.133 5.523 0 10-3.463 10-7.7C22 6.463 17.523 3 12 3z" />
                </svg>
                카카오로 계속하기
              </span>
            )}
          </Button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            로그인하면 서비스 이용약관 및 개인정보처리방침에 동의하는 것으로 간주됩니다.
          </p>
        </div>
      </div>
    </div>
  );
}

export function UserMenu() {
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  if (isLoading) {
    return (
      <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
    );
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
            alt={user.displayName || "User"}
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
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-48 bg-background rounded-lg shadow-lg border z-50 overflow-hidden">
            <div className="px-4 py-3 border-b">
              <p className="font-medium text-sm truncate">
                {user.displayName || "사용자"}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
              <div className="mt-1 flex items-center gap-1">
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  user.tier === "premium" 
                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {user.tier === "premium" ? "프리미엄" : "무료"}
                </span>
              </div>
            </div>

            <div className="py-1">
              {(user.role === "admin" || user.role === "subadmin") && (
                <a
                  href="/admin"
                  className="block px-4 py-2 text-sm hover:bg-muted transition-colors"
                  data-testid="link-admin-dashboard"
                >
                  관리자 대시보드
                </a>
              )}
              {user.role === "business" && (
                <a
                  href="/business"
                  className="block px-4 py-2 text-sm hover:bg-muted transition-colors"
                  data-testid="link-business-dashboard"
                >
                  업소 관리
                </a>
              )}
              {user.role === "exchange" && (
                <a
                  href="/exchange-admin"
                  className="block px-4 py-2 text-sm hover:bg-muted transition-colors"
                  data-testid="link-exchange-dashboard"
                >
                  환전율 관리
                </a>
              )}
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-destructive hover:bg-muted transition-colors"
                data-testid="button-logout"
              >
                로그아웃
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
