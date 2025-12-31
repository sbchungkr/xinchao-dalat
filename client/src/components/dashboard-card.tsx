import { Link } from "wouter";
import { LucideIcon } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { ReactNode } from "react";

interface DashboardCardProps {
  title: string;
  subtitle?: string;
  subtitleComponent?: ReactNode;
  icon: LucideIcon;
  href: string;
  iconColor?: string;
  badge?: string;
  badgeVariant?: "default" | "premium";
  isEmergency?: boolean;
  titleStyle?: "default" | "themed";
}

export function DashboardCard({ 
  title, 
  subtitle,
  subtitleComponent,
  icon: Icon, 
  href, 
  iconColor,
  badge,
  badgeVariant = "default",
  isEmergency = false,
  titleStyle = "default"
}: DashboardCardProps) {
  const { primaryColor } = useTheme();
  
  const isPremium = badgeVariant === "premium";
  const finalIconColor = isEmergency ? "#F44336" : (iconColor || primaryColor);

  return (
    <Link href={href}>
      <div 
        className="bg-white dark:bg-[#2A2C2E] rounded-xl pl-2 pr-3.5 py-3.5 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98] flex flex-col h-full min-h-[110px]"
        data-testid={`card-${title}`}
      >
        <div className="flex items-center gap-0">
          <div 
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ 
              backgroundColor: isPremium ? finalIconColor : `${finalIconColor}15`
            }}
          >
            <Icon 
              className="w-5 h-5" 
              style={{ color: isPremium ? "#FFFFFF" : finalIconColor }} 
            />
          </div>
          <div className="flex-1 min-w-0">
            {titleStyle === "themed" ? (
              <span 
                className="inline-block text-base font-bold px-2 py-1 rounded-md text-white leading-tight whitespace-nowrap"
                style={{ backgroundColor: primaryColor }}
              >
                {title}
              </span>
            ) : (
              <h3 className="text-base font-bold text-black dark:text-white leading-tight line-clamp-2">
                {title.includes('\n') ? (
                  title.split('\n').map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < title.split('\n').length - 1 && <br />}
                    </span>
                  ))
                ) : title}
              </h3>
            )}
          </div>
        </div>
        
        <div className="mt-auto pt-3">
          {badge ? (
            <span className="inline-block text-xs px-2 py-1 rounded-md font-medium text-white"
              style={{ backgroundColor: primaryColor }}
            >
              {badge}
            </span>
          ) : subtitleComponent ? (
            subtitleComponent
          ) : subtitle ? (
            <p className="text-sm text-[#666666] dark:text-[#AAAAAA] leading-tight line-clamp-1">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
