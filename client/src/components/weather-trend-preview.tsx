import { useState, useEffect, useRef } from "react";
import { TrendingUp, ExternalLink } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

const DANANG = { lat: 16.0544, lon: 108.2022 };
const ARCHIVE_API = "https://archive-api.open-meteo.com/v1/archive";
const FORECAST_API = "https://api.open-meteo.com/v1/forecast";
const MSN_URL = "https://www.msn.com/ko-kr/weather/forecast/in-%EB%B2%A0%ED%8A%B8%EB%82%A8,%EB%8B%A4%EB%82%AD?loc=eyJsIjoi64uk64KtIiwiciI6IuuLpOuCrSIsImMiOiLrsqDtirjrgqgiLCJpIjoiVk4iLCJ0IjoxMDIsImciOiJrby1rciIsIngiOiIxMDguMjIzOTk5MDIzNDM3NSIsInkiOiIxNi4wNzUxOTkxMjcxOTcyNjYifQ%3D%3D&weadegreetype=C#weathertrends";

interface TrendPoint {
  date: string;
  tempMax: number;
  tempMin: number;
  isForecast: boolean;
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function WeatherTrendCard() {
  const { primaryColor } = useTheme();
  const [points, setPoints] = useState<TrendPoint[]>([]);
  const [todayIdx, setTodayIdx] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  // 차트 컨테이너 너비 측정
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(400);
  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setChartWidth(Math.round(w));
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" }));
        const todayStr = formatDate(today);

        const archiveEnd = new Date(today);
        archiveEnd.setDate(archiveEnd.getDate() - 1);
        const archiveStart = new Date(today);
        archiveStart.setDate(archiveStart.getDate() - 30);

        const [archRes, fcastRes] = await Promise.all([
          fetch(`${ARCHIVE_API}?latitude=${DANANG.lat}&longitude=${DANANG.lon}&start_date=${formatDate(archiveStart)}&end_date=${formatDate(archiveEnd)}&daily=temperature_2m_max,temperature_2m_min&timezone=Asia/Ho_Chi_Minh`),
          fetch(`${FORECAST_API}?latitude=${DANANG.lat}&longitude=${DANANG.lon}&daily=temperature_2m_max,temperature_2m_min&timezone=Asia/Ho_Chi_Minh&forecast_days=10`),
        ]);

        const [archData, fcastData] = await Promise.all([archRes.json(), fcastRes.json()]);

        const archPoints: TrendPoint[] = (archData.daily?.time ?? []).map((date: string, i: number) => ({
          date,
          tempMax: Math.round(archData.daily.temperature_2m_max[i]),
          tempMin: Math.round(archData.daily.temperature_2m_min[i]),
          isForecast: false,
        }));

        const fcastPoints: TrendPoint[] = (fcastData.daily?.time ?? []).map((date: string, i: number) => ({
          date,
          tempMax: Math.round(fcastData.daily.temperature_2m_max[i]),
          tempMin: Math.round(fcastData.daily.temperature_2m_min[i]),
          isForecast: true,
        }));

        const allPoints = [...archPoints, ...fcastPoints];
        const idx = allPoints.findIndex(p => p.date === todayStr);
        setTodayIdx(idx >= 0 ? idx : archPoints.length);
        setPoints(allPoints);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // ── 로딩 스켈레톤 ──────────────────────────────────────────────────
  if (loading || points.length < 5) {
    return (
      <a href={MSN_URL} target="_blank" rel="noopener noreferrer" className="block mb-3">
        <div className="rounded-2xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] bg-white dark:bg-[#1A1A1A]" data-testid="card-weather-trend">
          {/* 타이틀 */}
          <div className="px-3 py-2.5" style={{ borderBottom: '1px solid #E6E6E6' }}>
            <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
              <TrendingUp className="w-4 h-4" style={{ color: primaryColor }} />
              날씨 추세
            </span>
          </div>
          {/* 로딩 (차트 영역) */}
          <div className="flex items-center justify-center bg-[#1A1F2E]" style={{ height: 110 }}>
            <div className="w-6 h-6 border-2 rounded-full animate-spin"
              style={{ borderColor: 'rgba(255,255,255,0.15)', borderTopColor: primaryColor }} />
          </div>
          {/* 푸터 */}
          <div className="px-3 py-2 flex items-center justify-between" style={{ borderTop: '1px solid #E6E6E6' }}>
            <p className="text-xs text-[#888888] dark:text-[#999999]">클릭하면 msn.com 상세 기상정보를 확인할 수 있습니다</p>
            <ExternalLink className="w-4 h-4 flex-shrink-0 text-[#AAAAAA]" />
          </div>
        </div>
      </a>
    );
  }

  // ── 차트 계산 ───────────────────────────────────────────────────────
  const W = chartWidth, H = 130;
  const padL = 6, padR = 6, padT = 12, padB = 22;
  const cW = W - padL - padR;
  const cH = H - padT - padB;
  const n = points.length;

  const globalMax = Math.max(...points.map(p => p.tempMax)) + 1;
  const globalMin = Math.min(...points.map(p => p.tempMin)) - 1;
  const range = globalMax - globalMin || 1;

  const getX = (i: number) => padL + (i / (n - 1)) * cW;
  const getY = (t: number) => padT + (1 - (t - globalMin) / range) * cH;

  const maxLinePts = points.map((p, i) => `${getX(i).toFixed(1)},${getY(p.tempMax).toFixed(1)}`).join(" ");
  const maxAreaPts = `${getX(0).toFixed(1)},${(padT + cH).toFixed(1)} ${maxLinePts} ${getX(n - 1).toFixed(1)},${(padT + cH).toFixed(1)}`;

  const minLinePts = points.map((p, i) => `${getX(i).toFixed(1)},${getY(p.tempMin).toFixed(1)}`).join(" ");
  const minAreaPts = `${getX(0).toFixed(1)},${(padT + cH).toFixed(1)} ${minLinePts} ${getX(n - 1).toFixed(1)},${(padT + cH).toFixed(1)}`;

  const monthLabels: { i: number; label: string }[] = [];
  points.forEach((p, i) => {
    const parts = p.date.split("-");
    if (parts[2] === "01" || i === 0) {
      monthLabels.push({ i, label: `${parseInt(parts[1], 10)}월` });
    }
  });

  const todayPoint = points[todayIdx] ?? points[points.length - 1];
  const todayX = getX(todayIdx);

  return (
    <a href={MSN_URL} target="_blank" rel="noopener noreferrer" className="block mb-3">
      <div
        className="rounded-2xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] cursor-pointer select-none bg-white dark:bg-[#1A1A1A]"
        data-testid="card-weather-trend"
      >
        {/* ── 타이틀 영역 (흰색 배경, 기상지도와 동일 구조) ── */}
        <div className="px-3 py-2.5 flex items-center justify-between" style={{ borderBottom: '1px solid #E6E6E6' }}>
          <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
            <TrendingUp className="w-4 h-4" style={{ color: primaryColor }} />
            날씨 추세
          </span>
          <span className="text-xs text-[#666666] dark:text-[#999999]">
            오늘 최고 <span className="text-[#E53935] font-semibold">{todayPoint.tempMax}°</span>
            {" / "}
            최저 <span className="text-[#1E88E5] font-semibold">{todayPoint.tempMin}°</span>
          </span>
        </div>

        {/* ── 차트 영역 (다크 배경 유지) ── */}
        <div ref={chartRef} className="bg-[#1A1F2E] px-2 pt-2 pb-0">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 130 }}>
            <polygon points={maxAreaPts} fill="rgba(220,60,50,0.45)" />
            <polygon points={minAreaPts} fill="rgba(60,120,220,0.55)" />
            <polyline points={maxLinePts} fill="none" stroke="rgba(255,110,100,0.9)" strokeWidth="1.2" strokeLinejoin="round" />
            <polyline points={minLinePts} fill="none" stroke="rgba(90,160,240,0.9)" strokeWidth="1.2" strokeLinejoin="round" />
            {todayIdx > 0 && todayIdx < n - 1 && (
              <line x1={todayX} y1={padT} x2={todayX} y2={padT + cH}
                stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="3,2" />
            )}
            <circle cx={todayX} cy={getY(todayPoint.tempMax)} r="3" fill="#FF7066" />
            <circle cx={todayX} cy={getY(todayPoint.tempMin)} r="3" fill="#6AB0E8" />
            {monthLabels.map(({ i, label }) => (
              <text key={i} x={getX(i)} y={H - 3} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.4)">{label}</text>
            ))}
            {todayIdx > 0 && todayIdx < n - 1 && (
              <text x={todayX} y={padT - 2} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.7)">오늘</text>
            )}
          </svg>
          {/* 범례 (차트 영역 안, 다크 배경) */}
          <div className="flex items-center gap-3 px-1 pt-1 pb-2">
            <div className="flex items-center gap-1">
              <span className="w-3 h-1.5 rounded-full bg-[#FF7066] inline-block" />
              <span className="text-[10px] text-white/50">일 최고</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-1.5 rounded-full bg-[#6AB0E8] inline-block" />
              <span className="text-[10px] text-white/50">일 최저</span>
            </div>
            <span className="text-[10px] text-white/30 ml-auto">← 과거 30일 | 예보 10일 →</span>
          </div>
        </div>

        {/* ── 푸터 영역 (흰색 배경, 기상지도와 동일 구조) ── */}
        <div className="px-3 py-2 flex items-center justify-between" style={{ borderTop: '1px solid #E6E6E6' }}>
          <p className="text-xs text-[#888888] dark:text-[#999999]">클릭하면 msn.com 상세 기상정보를 확인할 수 있습니다</p>
          <ExternalLink className="w-4 h-4 flex-shrink-0 text-[#AAAAAA]" />
        </div>
      </div>
    </a>
  );
}
