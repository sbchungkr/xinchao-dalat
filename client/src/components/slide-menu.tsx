import { useEffect } from "react";
import { useLocation } from "wouter";
import { X, Settings, User, List, MessageSquare, LogOut, ChevronRight, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import logoImage from "@assets/씬짜오다낭_-_복사본_1768820307425.jpg";

interface SlideMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

function getUserRoleBadge(user: { role: string; tier: string }) {
  if (user.role === 'admin') {
    return { text: '관리자', className: 'bg-red-500/10 text-red-600 dark:text-red-400' };
  }
  if (user.role === 'sub_admin') {
    return { text: '부관리자', className: 'bg-orange-500/10 text-orange-600 dark:text-orange-400' };
  }
  if (user.role === 'business') {
    return { text: '비즈니스 유저', className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' };
  }
  if (user.tier === 'premium') {
    return { text: '프리미엄 회원', className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' };
  }
  return { text: '무료 회원', className: 'bg-gray-500/10 text-gray-600 dark:text-gray-400' };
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

  const isAdminOrSubAdmin = user?.role === 'admin' || user?.role === 'sub_admin';
  const roleBadge = user ? getUserRoleBadge(user) : null;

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

      {/* Slide Menu - Left side */}
      <div 
        className={`fixed top-0 left-0 z-[101] h-full w-2/3 max-w-[320px] bg-background shadow-xl transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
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

          {/* User Info Section - Larger */}
          <div className="p-5 border-b border-border bg-muted/20">
            {user ? (
              <div className="flex flex-col items-center text-center gap-3">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-primary/20">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt="프로필" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-primary" />
                  )}
                </div>
                <div className="w-full">
                  <p className="font-bold text-lg text-foreground" data-testid="text-user-name">
                    {user.displayName || user.email?.split('@')[0] || '사용자'}
                  </p>
                  <p className="text-sm text-muted-foreground truncate" data-testid="text-user-email">
                    {user.email}
                  </p>
                  {roleBadge && (
                    <span className={`inline-block mt-2 px-3 py-1 text-xs font-medium rounded-full ${roleBadge.className}`}>
                      {roleBadge.text}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
                  <User className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-4">로그인이 필요합니다</p>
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
                  {/* Admin Dashboard - Only for admin/sub_admin */}
                  {isAdminOrSubAdmin && (
                    <button
                      onClick={() => handleMenuItemClick('/admin')}
                      className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                      data-testid="button-menu-admin"
                    >
                      <div className="flex items-center gap-3">
                        <LayoutDashboard className="w-5 h-5 text-red-500" />
                        <span className="font-medium">어드민 대시보드</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </button>
                  )}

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

                  <button
                    onClick={() => handleMenuItemClick('/settings')}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                    data-testid="button-menu-settings"
                  >
                    <div className="flex items-center gap-3">
                      <Settings className="w-5 h-5 text-muted-foreground" />
                      <span className="font-medium">설정</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>

                  {/* Logout Button - Below menu items */}
                  <div className="mt-4 px-1">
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
                </>
              )}
            </nav>
          </div>

          {/* Footer with Logo */}
          <div className="p-4 border-t border-border bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                <img src={logoImage} alt="XinChao DaNang" className="w-full h-full object-cover" />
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
