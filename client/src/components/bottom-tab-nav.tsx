import { useLocation, Link } from "wouter";
import { Home, Search, Heart, Languages, Settings } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { LoginModal } from "@/components/auth/login-modal";

const tabs = [
  { path: "/my-list", label: "내 리스트", icon: Heart },
  { path: "/search", label: "검색", icon: Search, requiresAuth: true },
  { path: "/", label: "홈", icon: Home },
  { path: "/translator", label: "번역", icon: Languages },
  { path: "/settings", label: "설정", icon: Settings },
];

export function BottomTabNav() {
  const [location] = useLocation();
  const { primaryColor } = useTheme();
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  return (
    <>
      <nav 
        className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#2A2C2E] border-t border-[#E0E0E0] dark:border-[#404244] z-50"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        data-testid="nav-bottom-tabs"
      >
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
          {tabs.map((tab) => {
            const isActive = location === tab.path;
            const Icon = tab.icon;
            
            if (tab.requiresAuth && !user) {
              return (
                <button
                  key={tab.path}
                  className="flex flex-col items-center justify-center gap-0.5 w-14 h-full transition-colors"
                  style={{ color: "#999999" }}
                  onClick={() => setShowLoginModal(true)}
                  data-testid={`tab-${tab.label}`}
                >
                  <Icon className="w-5 h-5" strokeWidth={2} />
                  <span className="text-xs font-medium">{tab.label}</span>
                </button>
              );
            }

            return (
              <Link key={tab.path} href={tab.path}>
                <button
                  className="flex flex-col items-center justify-center gap-0.5 w-14 h-full transition-colors"
                  style={{ 
                    color: isActive ? primaryColor : "#999999"
                  }}
                  data-testid={`tab-${tab.label}`}
                >
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-xs font-medium">{tab.label}</span>
                </button>
              </Link>
            );
          })}
        </div>
      </nav>

      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
      />
    </>
  );
}
