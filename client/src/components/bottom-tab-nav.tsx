import { useLocation, Link } from "wouter";
import { Home, Search, Heart, Languages, Settings } from "lucide-react";

const tabs = [
  { path: "/my-list", label: "내 리스트", icon: Heart },
  { path: "/search", label: "검색", icon: Search },
  { path: "/", label: "홈", icon: Home },
  { path: "/translator", label: "통역", icon: Languages },
  { path: "/settings", label: "설정", icon: Settings },
];

export function BottomTabNav() {
  const [location] = useLocation();

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#2A2C2E] border-t border-[#E0E0E0] dark:border-[#404244] z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      data-testid="nav-bottom-tabs"
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive = location === tab.path;
          const Icon = tab.icon;
          
          return (
            <Link key={tab.path} href={tab.path}>
              <button
                className={`flex flex-col items-center justify-center gap-1 w-16 h-full transition-colors ${
                  isActive 
                    ? "text-[#5DBDBD]" 
                    : "text-[#999999] hover:text-[#666666] dark:hover:text-[#BBBBBB]"
                }`}
                data-testid={`tab-${tab.label}`}
              >
                <Icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
