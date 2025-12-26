import { Link } from "wouter";
import { LucideIcon } from "lucide-react";

interface DashboardCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  href: string;
  iconColor?: string;
}

export function DashboardCard({ 
  title, 
  subtitle, 
  icon: Icon, 
  href, 
  iconColor = "#5DBDBD"
}: DashboardCardProps) {
  return (
    <Link href={href}>
      <div 
        className="bg-white dark:bg-[#2A2C2E] rounded-xl p-3 sm:p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98] flex items-start gap-3"
        data-testid={`card-${title}`}
      >
        <div 
          className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${iconColor}15` }}
        >
          <Icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: iconColor }} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm sm:text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] leading-tight">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-[#999999] dark:text-[#888888] mt-0.5 leading-tight">
            {subtitle}
          </p>
        </div>
      </div>
    </Link>
  );
}
