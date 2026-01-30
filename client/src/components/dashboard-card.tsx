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
  image?: string;
  imageHeight?: string;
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
  titleStyle = "default",
  image,
  imageHeight = "h-24"
}: DashboardCardProps) {
  const { primaryColor } = useTheme();
  
  const isPremium = badgeVariant === "premium";
  const finalIconColor = isEmergency ? "#F44336" : (iconColor || primaryColor);

  return (
    <Link href={href}>
      <div 
        className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98] flex flex-col h-full min-h-[125px]"
        data-testid={`card-${title}`}
      >
        {image ? (
          <div className={`relative w-full ${imageHeight} overflow-hidden`}>
            <img 
              src={image} 
              alt={title} 
              className="w-full h-full object-cover"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-transparent" />
            <div className="absolute top-2 left-2 right-2 flex items-start gap-1.5">
              <div 
                className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 bg-white/20 backdrop-blur-sm"
              >
                <Icon 
                  className="w-4 h-4 text-white" 
                />
              </div>
              <h3 
                className="text-sm font-bold text-white leading-tight line-clamp-2"
                style={{
                  textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 -1px 0 #000, 0 1px 0 #000, -1px 0 0 #000, 1px 0 0 #000'
                }}
              >
                {title.includes('\n') ? (
                  title.split('\n').map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < title.split('\n').length - 1 && <br />}
                    </span>
                  ))
                ) : title}
              </h3>
            </div>
          </div>
        ) : (
          <div className="px-3 py-2.5 flex items-center gap-1.5">
            <div 
              className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
              style={{ 
                backgroundColor: isPremium ? finalIconColor : `${finalIconColor}15`
              }}
            >
              <Icon 
                className="w-4 h-4" 
                style={{ color: isPremium ? "#FFFFFF" : finalIconColor }} 
              />
            </div>
            <div className="flex-1 min-w-0">
              {titleStyle === "themed" ? (
                <span 
                  className="inline-block text-sm font-bold px-1.5 py-0.5 rounded-md text-white leading-tight whitespace-nowrap"
                  style={{ backgroundColor: primaryColor }}
                >
                  {title}
                </span>
              ) : (
                <h3 className="text-xs font-bold text-black dark:text-white leading-tight line-clamp-2">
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
        )}
        
        <div className={`px-3 mt-auto ${image ? 'py-1.5' : 'py-2'}`}>
          {badge ? (
            <span className="inline-block text-xs px-2 py-0.5 rounded-md font-medium text-white"
              style={{ backgroundColor: primaryColor }}
            >
              {badge}
            </span>
          ) : subtitleComponent ? (
            subtitleComponent
          ) : subtitle ? (
            <p className="text-xs text-[#1A1A1A] dark:text-[#AAAAAA] leading-tight line-clamp-1">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
