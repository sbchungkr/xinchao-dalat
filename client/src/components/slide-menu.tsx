import { useEffect } from "react";
import { useLocation } from "wouter";
import { X, Settings, User, List, MessageSquare, LogOut, LogIn, ChevronRight, LayoutDashboard, Crown, Shield, ShieldCheck, Briefcase, UserCircle, Store, CalendarCheck, CalendarDays, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import profileLogo from "@assets/xinchao-dalat-profile-logo.png";
import menuLogo from "@assets/xinchao-dalat-menu-logo.png";

interface SlideMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

function getUserRoleBadge(user: { role: string; tier: string }) {
  if (user.role === 'admin') {
    return { 
      text: '씬짜오 달랏 관리자', 
      className: 'bg-red-500/10 text-red-600 dark:text-red-400',
      bgColor: 'bg-red-500/20',
      iconColor: 'text-red-600 dark:text-red-400',
      icon: Shield
    };
  }
  if (user.role === 'subadmin') {
    return { 
      text: '씬짜오 달랏 부관리자', 
      className: 'bg-red-500/10 text-red-600 dark:text-red-400',
      bgColor: 'bg-red-500/20',
      iconColor: 'text-red-600 dark:text-red-400',
      icon: ShieldCheck
    };
  }
  if (user.role === 'business') {
    return { 
      text: '비즈니스 회원', 
      className: 'bg-[#1E3A5F]/10',
      textColor: '#1E3A5F',
      bgColor: 'bg-[#1E3A5F]/20',
      iconColor: 'text-[#1E3A5F]',
      icon: Briefcase
    };
  }
  if (user.tier === 'premium') {
    return { 
      text: '프리미엄 회원', 
      className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-500/20',
      iconColor: 'text-amber-600 dark:text-amber-400',
      icon: Crown
    };
  }
  return { 
    text: '일반회원', 
    className: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
    bgColor: 'bg-gray-500/20',
    iconColor: 'text-gray-600 dark:text-gray-400',
    icon: UserCircle
  };
}

export function SlideMenu({ isOpen, onClose }: SlideMenuProps) {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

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
    window.location.assign("/logout");
  };

  const isAdminOrSubAdmin = user?.role === 'admin' || user?.role === 'subadmin';
  const roleBadge = user ? getUserRoleBadge(user) : null;

  if (!isOpen) {
    return null;
  }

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
        className={`fixed top-0 left-0 z-[101] h-full w-[70%] max-w-[400px] bg-background shadow-xl transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        data-testid="slide-menu"
      >
        <div className="flex flex-col h-full">
          {/* Header with Title and Close Button - h-18 (72px), 연한 회색 배경 */}
          <div className="flex items-center justify-between h-[72px] px-4 border-b border-border bg-gray-100 dark:bg-gray-800/50">
            <div className="w-10" />
            <div className="flex-1 text-center">
              <h2 className="text-xl font-bold text-foreground">씬짜오 달랏</h2>
              <p className="text-xs text-muted-foreground">달랏여행의 모든것</p>
            </div>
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
          <div className="p-3 border-b border-border bg-muted/20">
            {user ? (
              <div className="flex flex-col items-center text-center gap-0.5">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center overflow-hidden border-2 border-current/20 ${roleBadge?.bgColor || 'bg-gray-500/20'}`}>
                  {user.profileImage ? (
                    <img src={user.profileImage} alt="프로필" className="w-full h-full object-cover" />
                  ) : (
                    <img src={profileLogo} alt="씬짜오 달랏 로고" className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="w-full">
                  <p className="font-bold text-lg text-foreground leading-tight" data-testid="text-user-name">
                    {user.displayName || user.email?.split('@')[0] || '사용자'}
                  </p>
                  <p className="text-sm text-muted-foreground truncate leading-tight" data-testid="text-user-email">
                    {user.email}
                  </p>
                  {roleBadge && (
                    <span 
                      className={`inline-flex items-center gap-1.5 mt-1 px-3 py-1 text-xs font-medium rounded-full ${roleBadge.className}`}
                      style={roleBadge.textColor ? { color: roleBadge.textColor } : undefined}
                    >
                      <roleBadge.icon className="w-3.5 h-3.5" />
                      {roleBadge.text}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-2">
                <div className="w-18 h-18 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center overflow-hidden" style={{ width: '72px', height: '72px' }}>
                  <img src={profileLogo} alt="씬짜오 달랏 로고" className="w-full h-full object-cover" />
                </div>
                <p className="text-muted-foreground mb-4">로그인이 필요합니다</p>
                <Button 
                  onClick={() => handleMenuItemClick('/login')}
                  className="w-full bg-gray-400 hover:bg-gray-500 text-white border-0"
                  variant="ghost"
                  data-testid="button-slide-login"
                >
                  <LogIn className="w-4 h-4 mr-1" />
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
                      onClick={() => {
                        sessionStorage.setItem('openAdminSidebar', 'true');
                        handleMenuItemClick('/admin');
                      }}
                      className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                      data-testid="button-menu-admin"
                    >
                      <div className="flex items-center gap-3">
                        <LayoutDashboard className="w-5 h-5 text-red-500" />
                        <span className="font-medium text-red-500">관리자 대시보드</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-red-500" />
                    </button>
                  )}

                  {/* My Business - Only for business users */}
                  {user?.role === 'business' && (
                    <>
                      <button
                        onClick={() => handleMenuItemClick('/my-business')}
                        className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                        data-testid="button-menu-my-business"
                      >
                        <div className="flex items-center gap-3">
                          <Store className="w-5 h-5 text-[#1E3A5F]" />
                          <span className="font-medium text-[#1E3A5F]">내 업소관리</span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-[#1E3A5F]" />
                      </button>
                      <button
                        onClick={() => handleMenuItemClick('/business-reservations')}
                        className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                        data-testid="button-menu-business-reservations"
                      >
                        <div className="flex items-center gap-3">
                          <CalendarDays className="w-5 h-5 text-[#1E3A5F]" />
                          <span className="font-medium text-[#1E3A5F]">내 업소 예약관리</span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-[#1E3A5F]" />
                      </button>
                      <button
                        onClick={() => handleMenuItemClick('/partner-board')}
                        className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                        data-testid="button-menu-partner-board"
                      >
                        <div className="flex items-center gap-3">
                          <Megaphone className="w-5 h-5 text-[#1E3A5F]" />
                          <span className="font-medium text-[#1E3A5F]">파트너 공지</span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-[#1E3A5F]" />
                      </button>
                    </>
                  )}

                  {user?.role !== 'business' && (
                    <>
                      <button
                        onClick={() => handleMenuItemClick('/my-reservations')}
                        className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                        data-testid="button-menu-my-reservations"
                      >
                        <div className="flex items-center gap-3">
                          <CalendarCheck className="w-5 h-5 text-muted-foreground" />
                          <span className="font-medium">내 예약</span>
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

                  {/* Separator */}
                  <div className="my-1 border-t border-border" />

                  {/* Logout Menu Item */}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
                    data-testid="button-slide-logout"
                  >
                    <LogOut className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">로그아웃</span>
                  </button>

                  {/* Separator after logout */}
                  <div className="my-1 border-t border-border" />
                </>
              )}
            </nav>
          </div>

          {/* Footer with Logo - 연한 회색 배경 */}
          <div className="p-4 border-t border-border bg-gray-100 dark:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                <img src={menuLogo} alt="XinChao Dalat" className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="font-bold text-base text-foreground">XinChao Dalat</p>
                <p className="text-xs text-muted-foreground">달랏여행의 모든것</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
