import { useState, useEffect } from "react";
const mascotImg = "/mascot-nobg.png";

const SESSION_KEY = "splash_shown";
const VISIBLE_MS = 1800;
const FADE_MS = 500;

export function SplashScreen() {
  const [phase, setPhase] = useState<"visible" | "fading" | "done">("visible");

  useEffect(() => {
    const alreadyShown = sessionStorage.getItem(SESSION_KEY);
    if (alreadyShown) {
      setPhase("done");
      return;
    }

    sessionStorage.setItem(SESSION_KEY, "1");

    const t1 = setTimeout(() => setPhase("fading"), VISIBLE_MS);
    const t2 = setTimeout(() => setPhase("done"), VISIBLE_MS + FADE_MS);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#FFF9F0]"
      style={{
        transition: `opacity ${FADE_MS}ms ease-out`,
        opacity: phase === "fading" ? 0 : 1,
        pointerEvents: phase === "fading" ? "none" : "auto",
      }}
    >
      <div className="flex flex-col items-center justify-center gap-6 px-8 text-center">
        <img
          src={mascotImg}
          alt="씬짜오 다낭 마스코트"
          className="w-56 h-56 object-contain drop-shadow-xl"
        />
        <div className="flex flex-col gap-1">
          <p className="text-3xl font-black text-[#FF6B35] tracking-tight">씬짜오 다낭</p>
          <p className="text-base font-medium text-gray-500">다낭여행 이거하나면 끝</p>
        </div>
      </div>
    </div>
  );
}
