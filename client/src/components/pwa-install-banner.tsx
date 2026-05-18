import { useState } from "react";
import { X, Download, Share, Plus } from "lucide-react";
import { usePwaInstall } from "@/hooks/use-pwa-install";

export function PwaInstallBanner() {
  const { canInstall, platform, triggerInstall, dismiss } = usePwaInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (!canInstall) return null;

  if (platform === "ios") {
    return (
      <>
        <div className="fixed left-3 right-3 z-50 animate-in slide-in-from-bottom-4 duration-300"
          style={{ bottom: "calc(4rem + 8px)" }}>
          <div className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl overflow-hidden max-w-lg mx-auto">
            <div className="flex items-center gap-3 px-4 py-3">
              <img src="/icon-72x72.png" alt="씬짜오 다낭" className="w-12 h-12 rounded-xl flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[13px] text-gray-900 dark:text-white leading-tight">씬짜오 다낭 앱 설치</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">홈 화면에 추가하면 더 빠르게!</p>
              </div>
              <button onClick={() => setShowIosGuide(true)}
                className="bg-[#FF6B35] text-white text-[13px] font-semibold px-4 py-1.5 rounded-full flex-shrink-0">
                설치
              </button>
              <button onClick={dismiss} className="p-1 text-gray-400 flex-shrink-0">
                <X size={16} />
              </button>
            </div>
          </div>
        </div>

        {showIosGuide && (
          <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#1E1E1E] rounded-t-3xl w-full max-w-md p-6 pb-10 animate-in slide-in-from-bottom-4 duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <img src="/icon-72x72.png" alt="씬짜오 다낭" className="w-10 h-10 rounded-xl" />
                  <div>
                    <p className="font-bold text-[15px] dark:text-white">씬짜오 다낭</p>
                    <p className="text-[12px] text-gray-500">아이폰 홈 화면에 추가하기</p>
                  </div>
                </div>
                <button onClick={() => { setShowIosGuide(false); dismiss(); }} className="p-1 text-gray-400">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-5">
                <StepItem
                  num={1}
                  icon={<Share size={20} className="text-blue-500" />}
                  iconBg="bg-blue-50 dark:bg-blue-950"
                  title="하단 공유 버튼 탭"
                  desc='사파리 하단 가운데 공유 버튼(□↑)을 탭하세요'
                />
                <StepItem
                  num={2}
                  icon={<Plus size={20} className="text-green-500" />}
                  iconBg="bg-green-50 dark:bg-green-950"
                  title='"홈 화면에 추가" 선택'
                  desc='아래로 스크롤해서 "홈 화면에 추가"를 탭하세요'
                />
                <StepItem
                  num={3}
                  icon={<img src="/icon-48x48.png" alt="" className="w-5 h-5 rounded" />}
                  iconBg="bg-orange-50 dark:bg-orange-950"
                  title='우측 상단 "추가" 탭으로 완료'
                  desc='홈 화면에 씬짜오 다낭 앱 아이콘이 생깁니다'
                />
              </div>

              <div className="mt-5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                <p className="text-[12px] text-amber-700 dark:text-amber-400 text-center">
                  💡 반드시 사파리(Safari) 브라우저에서만 가능합니다
                </p>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  if (platform === "pc") {
    return (
      <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-4 duration-300 w-80">
        <div className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex items-start gap-3 p-4">
            <img src="/icon-72x72.png" alt="씬짜오 다낭" className="w-12 h-12 rounded-xl flex-shrink-0 shadow-sm" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[13px] text-gray-900 dark:text-white leading-tight">씬짜오 다낭 앱 설치</p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                PC에 설치하면 앱처럼 빠르게<br />실행할 수 있습니다
              </p>
              <button onClick={triggerInstall}
                className="mt-2.5 bg-[#FF6B35] text-white text-[12px] font-semibold px-4 py-1.5 rounded-full flex items-center gap-1.5">
                <Download size={12} />
                설치하기
              </button>
            </div>
            <button onClick={dismiss} className="p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 flex-shrink-0 -mt-0.5">
              <X size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed left-3 right-3 z-50 animate-in slide-in-from-bottom-4 duration-300"
      style={{ bottom: "calc(4rem + 8px)" }}>
      <div className="bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl overflow-hidden max-w-lg mx-auto">
        <div className="flex items-center gap-3 px-4 py-3">
          <img src="/icon-72x72.png" alt="씬짜오 다낭" className="w-12 h-12 rounded-xl flex-shrink-0 shadow-sm" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[13px] text-gray-900 dark:text-white leading-tight">씬짜오 다낭 앱 설치</p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">홈 화면에 추가하면 더 빠르게!</p>
          </div>
          <button onClick={triggerInstall}
            className="bg-[#FF6B35] text-white text-[13px] font-semibold px-4 py-1.5 rounded-full flex-shrink-0 flex items-center gap-1">
            <Download size={13} />
            설치
          </button>
          <button onClick={dismiss} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 flex-shrink-0">
            <X size={16} />
          </button>
        </div>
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
      <div className={`flex-shrink-0 rounded-xl p-2 ${iconBg}`}>
        {icon}
      </div>
      <div className="flex-1 pt-0.5">
        <p className="text-[13px] font-semibold text-gray-900 dark:text-white">{title}</p>
        <p className="text-[12px] text-gray-500 dark:text-gray-400 mt-0.5">{desc}</p>
      </div>
    </div>
  );
}
