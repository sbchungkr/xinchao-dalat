import { Moon, Sun, Monitor, Bell, Globe, Info, HelpCircle, LogOut, ChevronRight, Smartphone, Settings as SettingsIcon, Check } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

const themeColors = [
  { id: "auto", name: "자동", color: "linear-gradient(135deg, #5DBDBD 25%, #E91E8C 25%, #E91E8C 50%, #FF9800 50%, #FF9800 75%, #3F51B5 75%)" },
  { id: "turquoise", name: "청록색", color: "#5DBDBD" },
  { id: "pink", name: "핑크색", color: "#E91E8C" },
  { id: "lightblue", name: "연파랑", color: "#64B5F6" },
  { id: "lavender", name: "연보라", color: "#9575CD" },
  { id: "coral", name: "코랄색", color: "#FF7043" },
  { id: "khaki", name: "카키색", color: "#8D6E63" },
  { id: "orange", name: "오렌지", color: "#FF9800" },
  { id: "navy", name: "네이비", color: "#3F51B5" },
  { id: "mint", name: "민트색", color: "#26A69A" },
  { id: "darkgray", name: "진회색", color: "#607D8B" }
] as const;

const displayModes = [
  { id: "light", name: "라이트", icon: Sun },
  { id: "dark", name: "다크", icon: Moon },
  { id: "system", name: "시스템", icon: Monitor }
] as const;

export default function Settings() {
  const { theme, setTheme, appColor, setAppColor, primaryColor } = useTheme();

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="px-4 pt-4 pb-3 flex items-center justify-between" style={{ backgroundColor: primaryColor }}>
        <SettingsIcon className="w-5 h-5 text-white" />
        <h1 className="text-lg font-bold text-white" data-testid="text-page-title">
          설정
        </h1>
        <div className="w-5 h-5" />
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] p-4 mb-4">
          <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">
            앱 테마 색상
          </h3>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-4">
            자동 선택시 앱을 열 때마다 랜덤하게 변경됩니다
          </p>
          
          <div className="grid grid-cols-4 gap-3" data-testid="theme-color-grid">
            {themeColors.map((colorOption) => (
              <button
                key={colorOption.id}
                onClick={() => setAppColor(colorOption.id as any)}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${
                  appColor === colorOption.id 
                    ? "bg-[#F0F0F0] dark:bg-[#404244] border-2" 
                    : "hover:bg-[#F5F5F5] dark:hover:bg-[#353739] border-2 border-transparent"
                }`}
                style={{ 
                  borderColor: appColor === colorOption.id ? primaryColor : undefined 
                }}
                data-testid={`button-color-${colorOption.id}`}
              >
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center relative"
                  style={{ background: colorOption.color }}
                >
                  {appColor === colorOption.id && (
                    <Check className="w-5 h-5 text-white" />
                  )}
                </div>
                <span className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                  {colorOption.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] p-4 mb-4">
          <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">
            화면 모드
          </h3>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-4">
            앱의 밝기 모드를 선택하세요
          </p>
          
          <div className="flex gap-3" data-testid="display-mode-selector">
            {displayModes.map((mode) => {
              const Icon = mode.icon;
              const isSelected = theme === mode.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => setTheme(mode.id)}
                  className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    isSelected 
                      ? "border-current bg-opacity-10" 
                      : "border-transparent bg-[#F5F5F5] dark:bg-[#353739]"
                  }`}
                  style={{ 
                    borderColor: isSelected ? primaryColor : undefined,
                    backgroundColor: isSelected ? `${primaryColor}15` : undefined
                  }}
                  data-testid={`button-mode-${mode.id}`}
                >
                  <Icon 
                    className="w-6 h-6" 
                    style={{ color: isSelected ? primaryColor : "#666666" }}
                  />
                  <span 
                    className="text-sm font-medium"
                    style={{ color: isSelected ? primaryColor : "#666666" }}
                  >
                    {mode.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E0E0E0] dark:border-[#404244]">
            <div className="w-8 h-8 bg-[#F0F0F0] dark:bg-[#404244] rounded-lg flex items-center justify-center">
              <Bell className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
            </div>
            <span className="flex-1 text-[#1A1A1A] dark:text-[#ECEDEE]">알림 설정</span>
            <ChevronRight className="w-5 h-5 text-[#999999]" />
          </div>
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E0E0E0] dark:border-[#404244]">
            <div className="w-8 h-8 bg-[#F0F0F0] dark:bg-[#404244] rounded-lg flex items-center justify-center">
              <Globe className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
            </div>
            <span className="flex-1 text-[#1A1A1A] dark:text-[#ECEDEE]">언어</span>
            <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">한국어</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E0E0E0] dark:border-[#404244]">
            <div className="w-8 h-8 bg-[#F0F0F0] dark:bg-[#404244] rounded-lg flex items-center justify-center">
              <Info className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
            </div>
            <span className="flex-1 text-[#1A1A1A] dark:text-[#ECEDEE]">앱 정보</span>
            <ChevronRight className="w-5 h-5 text-[#999999]" />
          </div>
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E0E0E0] dark:border-[#404244]">
            <div className="w-8 h-8 bg-[#F0F0F0] dark:bg-[#404244] rounded-lg flex items-center justify-center">
              <HelpCircle className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
            </div>
            <span className="flex-1 text-[#1A1A1A] dark:text-[#ECEDEE]">도움말</span>
            <ChevronRight className="w-5 h-5 text-[#999999]" />
          </div>
          <div className="flex items-center gap-3 px-4 py-3.5">
            <div className="w-8 h-8 bg-[#F0F0F0] dark:bg-[#404244] rounded-lg flex items-center justify-center">
              <Smartphone className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
            </div>
            <span className="flex-1 text-[#1A1A1A] dark:text-[#ECEDEE]">버전</span>
            <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">2.0.0</span>
          </div>
        </div>

        <button 
          className="w-full flex items-center justify-center gap-2 py-4 mt-6 text-[#F44336] font-medium"
          data-testid="button-logout"
        >
          <LogOut className="w-5 h-5" />
          로그아웃
        </button>
      </main>
    </div>
  );
}
