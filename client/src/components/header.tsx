import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Search, Sun, Moon, MapPin, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";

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
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [titleIndex, setTitleIndex] = useState(0);
  
  const isAdmin = user?.role === "admin" || user?.role === "subadmin";

  useEffect(() => {
    const interval = setInterval(() => {
      setTitleIndex((prev) => (prev + 1) % rotatingTitles.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-2 md:px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary text-primary-foreground">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="flex flex-col min-w-[100px]">
              <span className="text-sm font-bold leading-tight transition-all duration-500" data-testid="text-app-name">
                {rotatingTitles[titleIndex].main}
              </span>
              <span 
                className="text-[10px] text-muted-foreground leading-tight transition-all duration-500"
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
            {isAdmin && (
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
            )}
            <button
              className="p-2 text-foreground/80 hover:text-foreground transition-colors"
              aria-label="검색"
              data-testid="button-search"
            >
              <Search className="w-5 h-5" />
            </button>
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
              className="p-2 text-foreground/80 hover:text-foreground transition-colors md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="메뉴"
              data-testid="button-menu-toggle"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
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
            {isAdmin && (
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
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
