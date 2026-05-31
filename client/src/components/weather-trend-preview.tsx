import { useState, useEffect } from "react";
import { TrendingUp, ChevronRight } from "lucide-react";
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

  if (loading || points.length < 5) {
    return (
      <div className="rounded-2xl overflow-hidden bg-[#1A1F2E] shadow-sm" style={{ height: 140 }}>
        <div className="flex items-center justify-center h-full">
          <div className="w-6 h-6 border-2 rounded-full animate-spin"
            style={{ borderColor: '#ffffff20', borderTopColor: primaryColor }} />
        </div>
      </div>
    );
  }

  const W = 400, H = 90;
  const padL = 6, padR = 6, padT = 8, padB = 22;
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
    <a href={MSN_URL} target="_blank" rel="noopener noreferrer" className="block">
      <div
        className="rounded-2xl overflow-hidden shadow-sm cursor-pointer select-none"
        style={{ backgroundColor: "#1A1F2E" }}
        data-testid="card-weather-trend"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-3 pb-1">
          <div className="flex items-center gap-2">
            <TrendingUp size={15} style={{ color: primaryColor }} />
            <span className="text-sm font-bold text-white">날씨 추세</span>
            <span className="text-xs text-white/50">다낭 최근 기온</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-white/60">
              최고 <span className="text-[#FF7066] font-semibold">{todayPoint.tempMax}°</span>
              {" / "}
              최저 <span className="text-[#6AB0E8] font-semibold">{todayPoint.tempMin}°</span>
            </span>
            <ChevronRight size={13} className="text-white/40" />
          </div>
        </div>

        {/* SVG Chart */}
        <div className="px-2 pb-1">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 90 }}>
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
              <text key={i} x={getX(i)} y={H - 4} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.4)">{label}</text>
            ))}
            {todayIdx > 0 && todayIdx < n - 1 && (
              <text x={todayX} y={padT - 2} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.7)">오늘</text>
            )}
          </svg>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 px-4 pb-3">
          <div className="flex items-center gap-1">
            <span className="w-3 h-1.5 rounded-full bg-[#FF7066] inline-block" />
            <span className="text-[10px] text-white/50">일 최고</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-1.5 rounded-full bg-[#6AB0E8] inline-block" />
            <span className="text-[10px] text-white/50">일 최저</span>
          </div>
          <span className="text-[10px] text-white/30 ml-auto">← 과거 | 예보 →</span>
        </div>
      </div>
    </a>
  );
}
