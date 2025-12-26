import { Link } from "wouter";
import { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DashboardCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  href: string;
  iconColor?: string;
  badge?: string;
  badgeVariant?: "default" | "premium";
}

export function DashboardCard({ 
  title, 
  subtitle, 
  icon: Icon, 
  href, 
  iconColor = "#5DBDBD",
  badge,
  badgeVariant = "default"
}: DashboardCardProps) {
  return (
    <Link href={href}>
      <div 
        className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98] flex items-start gap-3 h-full min-h-[88px]"
        data-testid={`card-${title}`}
      >
        <div 
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${iconColor}15` }}
        >
          <Icon className="w-5 h-5" style={{ color: iconColor }} />
        </div>
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] leading-tight">
              {title}
            </h3>
            <p className="text-xs text-[#999999] dark:text-[#888888] mt-1 leading-tight line-clamp-2">
              {subtitle}
            </p>
          </div>
          {badge && (
            <div className="mt-2">
              <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${
                badgeVariant === "premium" 
                  ? "bg-[#9C27B0] text-white"
                  : "bg-[#5DBDBD]/10 text-[#5DBDBD]"
              }`}>
                {badge}
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
