import { useEffect } from "react";
import { useLocation } from "wouter";
import { X, MapPin, Settings, User, List, MessageSquare, LogOut, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

interface SlideMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SlideMenu({ isOpen, onClose }: SlideMenuProps) {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleMenuItemClick = (href: string) => {
    onClose();
    setLocation(href);
  };

  const handleLogout = () => {
    onClose();
    logout();
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 z-[100] bg-black/50 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        data-testid="slide-menu-overlay"
      />

      {/* Slide Menu */}
      <div 
        className={`fixed top-0 right-0 z-[101] h-full w-2/3 max-w-[320px] bg-background shadow-xl transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        data-testid="slide-menu"
      >
        <div className="flex flex-col h-full">
          {/* Close Button */}
          <div className="flex justify-end p-4 border-b border-border">
            <button
              onClick={onClose}
              className="p-2 text-foreground/80 hover:text-foreground transition-colors"
              aria-label="닫기"
              data-testid="button-slide-menu-close"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* User Info Section */}
          <div className="p-4 border-b border-border">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt="프로필" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-6 h-6 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate" data-testid="text-user-name">
                    {user.displayName || user.email?.split('@')[0] || '사용자'}
                  </p>
                  <p className="text-sm text-muted-foreground truncate" data-testid="text-user-email">
                    {user.email}
                  </p>
                  {user.tier === 'premium' && (
                    <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-amber-500/10 text-amber-600 rounded-full">
                      프리미엄 회원
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-2">
                <p className="text-muted-foreground mb-3">로그인이 필요합니다</p>
                <Button 
                  onClick={() => handleMenuItemClick('/login')}
                  className="w-full"
                  data-testid="button-slide-login"
                >
                  로그인 / 회원가입
                </Button>
              </div>
            )}
          </div>

          {/* Menu Items */}
          <div className="flex-1 overflow-y-auto">
            <nav className="p-2">
              {user && (
                <>
                  <button
                    onClick={() => handleMenuItemClick('/settings')}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                    data-testid="button-menu-settings"
                  >
                    <div className="flex items-center gap-3">
                      <Settings className="w-5 h-5 text-muted-foreground" />
                      <span className="font-medium">유저설정</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>

                  <button
                    onClick={() => handleMenuItemClick('/my-list')}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                    data-testid="button-menu-my-list"
                  >
                    <div className="flex items-center gap-3">
                      <List className="w-5 h-5 text-muted-foreground" />
                      <span className="font-medium">나만의 리스트</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>

                  <button
                    onClick={() => handleMenuItemClick('/business-inquiry')}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                    data-testid="button-menu-inquiry"
                  >
                    <div className="flex items-center gap-3">
                      <MessageSquare className="w-5 h-5 text-muted-foreground" />
                      <span className="font-medium">내 문의내역</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>
                </>
              )}
            </nav>
          </div>

          {/* Logout Button */}
          {user && (
            <div className="p-4 border-t border-border">
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={handleLogout}
                data-testid="button-slide-logout"
              >
                <LogOut className="w-4 h-4" />
                로그아웃
              </Button>
            </div>
          )}

          {/* Footer with Logo */}
          <div className="p-4 border-t border-border bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-primary-foreground">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-foreground">XinChao DaNang</p>
                <p className="text-xs text-muted-foreground">다낭여행의 모든것</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
