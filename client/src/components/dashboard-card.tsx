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
  icon: Icon,
  href,
  iconColor,
  badge,
  badgeVariant = "default",
  isEmergency = false,
  image,
}: DashboardCardProps) {
  const { primaryColor } = useTheme();

  const isPremium = badgeVariant === "premium";
  const finalIconColor = isEmergency ? "#F44336" : (iconColor || primaryColor);

  const renderTitle = () => (
    <h3
      className="text-base font-bold text-white leading-tight line-clamp-2 flex items-start gap-1.5"
      style={{
        textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 -1px 0 #000, 0 1px 0 #000, -1px 0 0 #000, 1px 0 0 #000'
      }}
    >
      <Icon
        className="w-4 h-4 flex-shrink-0 mt-0.5"
        style={{
          color: 'white',
          filter: 'drop-shadow(-1px -1px 0 #000) drop-shadow(1px -1px 0 #000) drop-shadow(-1px 1px 0 #000) drop-shadow(1px 1px 0 #000)'
        }}
      />
      <span>
        {title.includes('\n') ? (
          title.split('\n').map((line, i) => (
            <span key={i}>
              {line}
              {i < title.split('\n').length - 1 && <br />}
            </span>
          ))
        ) : title}
      </span>
    </h3>
  );

  return (
    <Link href={href}>
      <div
        className="relative bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98] h-full min-h-[125px]"
        data-testid={`card-${title}`}
      >
        {image ? (
          <>
            <img
              src={image}
              alt={title}
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/20 to-transparent" />
            {badge && (
              <span
                className="absolute bottom-2 right-2 inline-block text-xs px-2 py-0.5 rounded-md font-medium text-white shadow"
                style={{ backgroundColor: primaryColor }}
              >
                {badge}
              </span>
            )}
            <div className="absolute top-2 left-2 right-2">
              {renderTitle()}
            </div>
          </>
        ) : (
          <div
            className="absolute inset-0 flex items-end p-3"
            style={{ backgroundColor: `${finalIconColor}20` }}
          >
            <div className="flex flex-col gap-1">
              {badge && (
                <span
                  className="inline-block self-start text-xs px-2 py-0.5 rounded-md font-medium text-white"
                  style={{ backgroundColor: isPremium ? finalIconColor : primaryColor }}
                >
                  {badge}
                </span>
              )}
              <h3 className="text-base font-bold text-black dark:text-white leading-tight line-clamp-2 flex items-start gap-1.5">
                <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: finalIconColor }} />
                <span>
                  {title.includes('\n') ? (
                    title.split('\n').map((line, i) => (
                      <span key={i}>
                        {line}
                        {i < title.split('\n').length - 1 && <br />}
                      </span>
                    ))
                  ) : title}
                </span>
              </h3>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
