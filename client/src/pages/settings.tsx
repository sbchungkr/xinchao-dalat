import { Moon, Sun, Bell, Globe, Info, HelpCircle, LogOut, ChevronRight, Smartphone } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/components/theme-provider";

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const settingsSections = [
    {
      title: "앱 설정",
      items: [
        {
          icon: isDark ? Moon : Sun,
          label: "다크 모드",
          type: "toggle" as const,
          value: isDark,
          onToggle: toggleTheme
        },
        {
          icon: Bell,
          label: "알림 설정",
          type: "link" as const,
          href: "/settings/notifications"
        },
        {
          icon: Globe,
          label: "언어",
          type: "value" as const,
          value: "한국어"
        }
      ]
    },
    {
      title: "정보",
      items: [
        {
          icon: Info,
          label: "앱 정보",
          type: "link" as const,
          href: "/settings/about"
        },
        {
          icon: HelpCircle,
          label: "도움말",
          type: "link" as const,
          href: "/settings/help"
        },
        {
          icon: Smartphone,
          label: "버전",
          type: "value" as const,
          value: "2.0.0"
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 pt-12 pb-4">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]" data-testid="text-page-title">
            설정
          </h1>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="bg-gradient-to-r from-[#5DBDBD] to-[#7DD4D4] rounded-2xl p-4 mb-6" data-testid="card-profile">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">G</span>
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-white">게스트</h2>
              <p className="text-sm text-white/80">로그인하면 데이터가 동기화됩니다</p>
            </div>
          </div>
        </div>

        {settingsSections.map((section) => (
          <div key={section.title} className="mb-6">
            <h3 className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-2 px-1">
              {section.title}
            </h3>
            <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden">
              {section.items.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-3 px-4 py-3.5 ${
                      index < section.items.length - 1 
                        ? "border-b border-[#E0E0E0] dark:border-[#404244]" 
                        : ""
                    }`}
                    data-testid={`setting-${item.label}`}
                  >
                    <div className="w-8 h-8 bg-[#F0F0F0] dark:bg-[#404244] rounded-lg flex items-center justify-center">
                      <Icon className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
                    </div>
                    <span className="flex-1 text-[#1A1A1A] dark:text-[#ECEDEE]">
                      {item.label}
                    </span>
                    {item.type === "toggle" && (
                      <Switch 
                        checked={item.value} 
                        onCheckedChange={item.onToggle}
                        data-testid={`switch-${item.label}`}
                      />
                    )}
                    {item.type === "value" && (
                      <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                        {item.value}
                      </span>
                    )}
                    {item.type === "link" && (
                      <ChevronRight className="w-5 h-5 text-[#999999]" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <button 
          className="w-full flex items-center justify-center gap-2 py-3 text-[#F44336] font-medium"
          data-testid="button-logout"
        >
          <LogOut className="w-5 h-5" />
          로그아웃
        </button>
      </main>
    </div>
  );
}
