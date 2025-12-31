import { Sun, Cloud } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

export function WeatherSubtitle() {
  const { primaryColor } = useTheme();
  
  return (
    <span className="flex items-center gap-1 text-xs text-[#666666] dark:text-[#AAAAAA]">
      서울 <Sun className="w-3 h-3 inline" style={{ color: primaryColor }} /> -6° 
      <span className="mx-1">|</span>
      다낭 <Cloud className="w-3 h-3 inline" style={{ color: primaryColor }} /> 20°
    </span>
  );
}
