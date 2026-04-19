import { useEffect, useState } from "react";

const titles = [
  { main: "XinChao DaNang", sub: "씬짜오 다낭", mainFont: "Quicksand", subFont: "Gowun Dodum" },
  { main: "씬짜오 다낭", sub: "XinChao DaNang", mainFont: "Gowun Dodum", subFont: "Quicksand" },
];

export function QuicksandGowunDodum() {
  const [idx, setIdx] = useState(0);
  const [vis, setVis] = useState(true);

  useEffect(() => {
    const t = setInterval(() => {
      setVis(false);
      setTimeout(() => {
        setIdx((p) => (p + 1) % titles.length);
        setTimeout(() => setVis(true), 50);
      }, 400);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const cur = titles[idx];

  return (
    <div className="h-full min-h-[280px] flex items-center justify-center bg-gradient-to-br from-orange-50 to-rose-50 p-4">
      <div className="w-full max-w-[400px]">
        <div
          className="relative rounded-2xl px-5 py-4 shadow-lg flex items-center gap-3"
          style={{ background: "linear-gradient(135deg, #FF6B35 0%, #FF8E53 100%)" }}
        >
          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center text-2xl shrink-0 shadow">
            🥭
          </div>
          <div
            className={`flex-1 transition-opacity duration-300 ${vis ? "opacity-100" : "opacity-0"}`}
          >
            <div
              className="text-white leading-tight"
              style={{ fontFamily: `'${cur.mainFont}', sans-serif`, fontWeight: 700, fontSize: "22px" }}
            >
              {cur.main}
            </div>
            <div
              className="text-white/85 leading-tight mt-0.5"
              style={{ fontFamily: `'${cur.subFont}', sans-serif`, fontWeight: 400, fontSize: "13px" }}
            >
              {cur.sub}
            </div>
          </div>
        </div>
        <p className="text-center text-xs text-gray-500 mt-3 font-medium">
          1. Quicksand + Gowun Dodum
        </p>
      </div>
    </div>
  );
}
