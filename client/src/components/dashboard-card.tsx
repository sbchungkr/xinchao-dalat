import { Link } from "wouter";
import { LucideIcon } from "lucide-react";

interface DashboardCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  color?: string;
  badge?: string;
}

export function DashboardCard({ 
  title, 
  description, 
  icon: Icon, 
  href, 
  color = "#5DBDBD",
  badge
}: DashboardCardProps) {
  return (
    <Link href={href}>
      <div 
        className="relative bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] dark:shadow-[0px_2px_4px_rgba(0,0,0,0.2)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
        data-testid={`card-${title}`}
      >
        {badge && (
          <span className="absolute top-2 right-2 bg-[#5DBDBD] text-white text-xs font-medium px-2 py-0.5 rounded-full">
            {badge}
          </span>
        )}
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
        <h3 className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">
          {title}
        </h3>
        <p className="text-sm text-[#666666] dark:text-[#BBBBBB] line-clamp-2">
          {description}
        </p>
      </div>
    </Link>
  );
}
