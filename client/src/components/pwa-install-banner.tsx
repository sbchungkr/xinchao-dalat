import { useState } from "react";
import { X, Download, Share, Plus, Menu } from "lucide-react";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import type { BrowserType } from "@/hooks/use-pwa-install";

export function PwaInstallBanner() {
  const { canInstall, platform, browserType, hasNativePrompt, triggerInstall, dismiss, dismissForWeek } = usePwaInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (!canInstall) return null;

  const handleInstallClick = () => {
    if (hasNativePrompt) {
      triggerInstall();
    } else {
      setShowGuide(true);
    }
  };

  if (platform === "ios") {
    return (
      <>
        <MobileBanner onInstall={() => setShowGuide(true)} onDismiss={dismiss} onDismissWeek={dismissForWeek} />
        {showGuide && <IosGuide onClose={() => { setShowGuide(false); dismiss(); }} />}
      </>
    );
  }

  if (platform === "android" && !hasNativePrompt) {
    return (
      <>
        <MobileBanner onInstall={() => setShowGuide(true)} onDismiss={dismiss} onDismissWeek={dismissForWeek} />
        {showGuide && <AndroidManualGuide browser={browserType} onClose={() => { setShowGuide(false); dismiss(); }} />}
      </>
    );
  }

  if (platform === "android" && hasNativePrompt) {
    return <MobileBanner onInstall={triggerInstall} onDismiss={dismiss} onDismissWeek={dismissForWeek} />;
  }

  /* PC */
  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-4 duration-300 w-80">
      <div className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl overflow-hidden">
        <div className="p-4">
          <div className="flex items-start gap-3">
            <img src="/icon-72x72.png" alt="씬짜오 다낭" className="w-12 h-12 rounded-lg flex-shrink-0 shadow-sm" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[15px] text-gray-900 dark:text-white leading-tight">씬짜오 다낭 앱 설치</p>
              <p className="text-[13px] text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                홈화면에 추가해서 간편하게 이용하세요.
              </p>
            </div>
            <button onClick={() => dismiss()} className="p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 flex-shrink-0 -mt-0.5">
              <X size={16} />
            </button>
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={dismissForWeek}
              className="flex-1 text-[13px] font-medium text-gray-500 dark:text-gray-400 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-transparent">
              1주일간 보지않기
            </button>
            <button onClick={handleInstallClick}
              className="flex-1 bg-[#FF6B35] text-white text-[14px] font-semibold py-2 rounded-lg flex items-center justify-center gap-1.5 border-0">
              <Download size={14} />
              설치하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileBanner({ onInstall, onDismiss, onDismissWeek }: {
  onInstall: () => void;
  onDismiss: () => void;
  onDismissWeek: () => void;
}) {
  return (
    <div className="fixed left-3 right-3 z-50 animate-in slide-in-from-bottom-4 duration-300"
      style={{ bottom: "calc(4rem + 8px)" }}>
      <div className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl overflow-hidden max-w-lg mx-auto">
        <div className="px-4 pt-3 pb-3">
          {/* 상단: 아이콘 + 텍스트 + X */}
          <div className="flex items-center gap-3">
            <img src="/icon-72x72.png" alt="씬짜오 다낭" className="w-12 h-12 rounded-lg flex-shrink-0 shadow-sm" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[15px] text-gray-900 dark:text-white leading-tight">씬짜오 다낭 앱 설치</p>
              <p className="text-[13px] text-gray-500 dark:text-gray-400 mt-0.5">홈화면에 추가해서 간편하게 이용하세요.</p>
            </div>
            <button onClick={onDismiss} className="p-1 text-gray-400 flex-shrink-0 self-start">
              <X size={16} />
            </button>
          </div>
          {/* 하단: 두 버튼 */}
          <div className="flex gap-2 mt-3">
            <button onClick={onDismissWeek}
              className="flex-1 text-[13px] font-medium text-gray-500 dark:text-gray-400 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-transparent">
              1주일간 보지않기
            </button>
            <button onClick={onInstall}
              className="flex-1 bg-[#FF6B35] text-white text-[14px] font-semibold py-2 rounded-lg flex items-center justify-center gap-1.5 border-0">
              <Download size={14} />
              설치
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function IosGuide({ onClose }: { onClose: () => void }) {
  return (
    <GuideModal onClose={onClose} title="아이폰 홈 화면에 추가하기">
      <StepItem num={1}
        icon={<Share size={20} className="text-blue-500" />}
        iconBg="bg-blue-50 dark:bg-blue-950"
        title="하단 공유 버튼 탭"
        desc="사파리 하단 가운데 공유 버튼(□↑)을 탭하세요" />
      <StepItem num={2}
        icon={<Plus size={20} className="text-green-500" />}
        iconBg="bg-green-50 dark:bg-green-950"
        title='"홈 화면에 추가" 선택'
        desc='아래로 스크롤해서 "홈 화면에 추가"를 탭하세요' />
      <StepItem num={3}
        icon={<img src="/icon-48x48.png" alt="" className="w-5 h-5 rounded" />}
        iconBg="bg-orange-50 dark:bg-orange-950"
        title='우측 상단 "추가" 탭으로 완료'
        desc="홈 화면에 씬짜오 다낭 앱 아이콘이 생깁니다" />
      <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
        <p className="text-[12px] text-amber-700 dark:text-amber-400 text-center">
          💡 반드시 사파리(Safari) 브라우저에서만 가능합니다
        </p>
      </div>
    </GuideModal>
  );
}

function AndroidManualGuide({ browser, onClose }: { browser: BrowserType; onClose: () => void }) {
  const isSamsung = browser === "samsung";
  const isFirefox = browser === "firefox";

  const title = isSamsung
    ? "삼성 인터넷에서 앱 설치하기"
    : isFirefox
    ? "파이어폭스에서 앱 설치하기"
    : "브라우저에서 앱 설치하기";

  return (
    <GuideModal onClose={onClose} title={title}>
      <StepItem num={1}
        icon={<Menu size={20} className="text-gray-600 dark:text-gray-300" />}
        iconBg="bg-gray-100 dark:bg-gray-800"
        title={isSamsung ? "우측 하단 ☰ 메뉴 탭" : isFirefox ? "우측 상단 ⋮ 메뉴 탭" : "브라우저 메뉴(⋮) 탭"}
        desc={isSamsung
          ? "화면 하단 오른쪽 세 줄(☰) 버튼을 탭하세요"
          : isFirefox
          ? "주소창 오른쪽 세 점(⋮) 버튼을 탭하세요"
          : "브라우저 상단 오른쪽 메뉴 버튼을 탭하세요"} />
      <StepItem num={2}
        icon={<Plus size={20} className="text-green-500" />}
        iconBg="bg-green-50 dark:bg-green-950"
        title='"홈 화면에 추가" 선택'
        desc={isFirefox
          ? '"페이지" 또는 "홈 화면에 추가"를 탭하세요'
          : '"홈 화면에 추가"를 탭하세요'} />
      <StepItem num={3}
        icon={<img src="/icon-48x48.png" alt="" className="w-5 h-5 rounded" />}
        iconBg="bg-orange-50 dark:bg-orange-950"
        title='"추가" 탭으로 완료'
        desc="홈 화면에 씬짜오 다낭 앱 아이콘이 생깁니다" />
      {isSamsung && (
        <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl p-3">
          <p className="text-[12px] text-blue-700 dark:text-blue-400 text-center">
            💡 삼성 인터넷 앱에서 실행 중인지 확인하세요
          </p>
        </div>
      )}
    </GuideModal>
  );
}

function GuideModal({ onClose, title, children }: { onClose: () => void; title: string; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#1E1E1E] rounded-t-3xl w-full max-w-md p-6 pb-10 animate-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <img src="/icon-72x72.png" alt="씬짜오 다낭" className="w-10 h-10 rounded-xl" />
            <div>
              <p className="font-bold text-[15px] dark:text-white">씬짜오 다낭</p>
              <p className="text-[12px] text-gray-500">{title}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-5">{children}</div>
      </div>
    </div>
  );
}

function StepItem({
  num, icon, iconBg, title, desc,
}: {
  num: number;
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 w-6 h-6 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mt-0.5">
        <span className="text-[11px] font-bold text-gray-600 dark:text-gray-400">{num}</span>
      </div>
      <div className={`flex-shrink-0 rounded-xl p-2 ${iconBg}`}>{icon}</div>
      <div className="flex-1 pt-0.5">
        <p className="text-[13px] font-semibold text-gray-900 dark:text-white">{title}</p>
        <p className="text-[12px] text-gray-500 dark:text-gray-400 mt-0.5">{desc}</p>
      </div>
    </div>
  );
}
