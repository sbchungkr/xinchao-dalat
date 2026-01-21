import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Sun, Moon, MapPin, Settings, User, List, MessageSquare, LogOut, ChevronRight, Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import mangoLogo from "@/assets/mango-logo.png";

const rotatingTitles = [
  { main: "XinChao DaNang", sub: "신짜오 다낭" },
  { main: "신짜오 다낭", sub: "XinChao DaNang" },
];

const navItems = [
  { href: "/", label: "홈" },
  { href: "/attractions", label: "인기 명소" },
  { href: "/restaurants", label: "맛집" },
  { href: "/accommodations", label: "숙박" },
  { href: "/transport", label: "교통" },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSlideMenuOpen, setIsSlideMenuOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [titleIndex, setTitleIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const { user, logout, isLoading } = useAuth();

  const { data: unreadData } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/unread-count"],
    enabled: !!user,
    refetchInterval: 30000,
  });
  const unreadCount = unreadData?.count || 0;

  useEffect(() => {
    const interval = setInterval(() => {
      setIsFading(true);
      setTimeout(() => {
        setTitleIndex((prev) => (prev + 1) % rotatingTitles.length);
        setIsFading(false);
      }, 800);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Prevent body scroll when slide menu is open
  useEffect(() => {
    if (isSlideMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isSlideMenuOpen]);

  const handleMenuItemClick = (href: string) => {
    setIsSlideMenuOpen(false);
    setLocation(href);
  };

  const handleLogout = () => {
    setIsSlideMenuOpen(false);
    logout();
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-2 md:px-4 lg:px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-full overflow-hidden">
                <img src={mangoLogo} alt="XinChao DaNang" className="w-8 h-8 object-contain" />
              </div>
              <div className="flex flex-col min-w-[100px]">
                <span className={`text-sm font-bold leading-tight transition-opacity duration-700 ${isFading ? 'opacity-0' : 'opacity-100'}`} data-testid="text-app-name">
                  {rotatingTitles[titleIndex].main}
                </span>
                <span 
                  className={`text-[10px] text-muted-foreground leading-tight transition-opacity duration-700 ${isFading ? 'opacity-0' : 'opacity-100'}`}
                  data-testid="text-app-subtitle"
                >
                  {rotatingTitles[titleIndex].sub}
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1" data-testid="nav-desktop">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={location === item.href ? "secondary" : "ghost"}
                    size="sm"
                    className="font-medium"
                    data-testid={`nav-link-${item.label}`}
                  >
                    {item.label}
                  </Button>
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-1">
              <Link href="/admin">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-foreground/80 hover:text-foreground"
                  aria-label="관리자"
                  data-testid="button-admin"
                >
                  <Settings className="w-5 h-5" />
                </Button>
              </Link>
              <button
                className="p-2 text-foreground/80 hover:text-foreground transition-colors"
                onClick={toggleTheme}
                aria-label={theme === "light" ? "다크 모드" : "라이트 모드"}
                data-testid="button-theme-toggle"
              >
                {theme === "light" ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </button>
              <button
                className="relative p-2 text-foreground/80 hover:text-foreground transition-colors"
                onClick={() => setLocation("/notifications")}
                aria-label="알림"
                data-testid="button-notifications"
              >
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full px-1">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
              <button
                className="p-2 text-foreground/80 hover:text-foreground transition-colors"
                onClick={() => setIsSlideMenuOpen(true)}
                aria-label="메뉴"
                data-testid="button-menu-toggle"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden border-t border-border bg-background" data-testid="nav-mobile">
            <nav className="flex flex-col p-4 gap-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={location === item.href ? "secondary" : "ghost"}
                    className="w-full justify-start font-medium"
                    onClick={() => setIsMenuOpen(false)}
                    data-testid={`nav-mobile-link-${item.label}`}
                  >
                    {item.label}
                  </Button>
                </Link>
              ))}
              <Link href="/admin">
                <Button
                  variant={location.startsWith("/admin") ? "secondary" : "ghost"}
                  className="w-full justify-start font-medium gap-2"
                  onClick={() => setIsMenuOpen(false)}
                  data-testid="nav-mobile-link-admin"
                >
                  <Settings className="w-4 h-4" />
                  관리자
                </Button>
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Slide Menu Overlay */}
      <div 
        className={`fixed inset-0 z-[100] bg-black/50 transition-opacity duration-300 ${
          isSlideMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsSlideMenuOpen(false)}
        data-testid="slide-menu-overlay"
      />

      {/* Slide Menu */}
      <div 
        className={`fixed top-0 right-0 z-[101] h-full w-2/3 max-w-[320px] bg-background shadow-xl transform transition-transform duration-300 ease-in-out ${
          isSlideMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        data-testid="slide-menu"
      >
        <div className="flex flex-col h-full">
          {/* Close Button - 메인 헤더와 동일한 높이 h-16 */}
          <div className="flex items-center justify-end h-16 px-4 border-b border-border bg-amber-50 dark:bg-amber-900/20">
            <button
              onClick={() => setIsSlideMenuOpen(false)}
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

          {/* Footer with Logo - 연한 노란색 배경 */}
          <div className="p-4 border-t border-border bg-amber-50 dark:bg-amber-900/20">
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
