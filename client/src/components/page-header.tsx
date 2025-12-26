import { ChevronLeft, LucideIcon } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  rightAction?: ReactNode;
  showProgress?: boolean;
  progress?: number;
  progressText?: string;
}

export function PageHeader({ 
  title, 
  subtitle, 
  icon: Icon,
  rightAction,
  showProgress,
  progress = 0,
  progressText
}: PageHeaderProps) {
  const { primaryColor } = useTheme();

  return (
    <header 
      className="px-4 py-3 sticky top-0 z-40"
      style={{ backgroundColor: primaryColor }}
    >
      <div className="max-w-lg mx-auto">
        <div className="grid grid-cols-[40px_1fr_40px] items-center gap-2">
          <Link href="/">
            <Button variant="ghost" size="icon" className="h-9 w-9 text-white hover:bg-white/20" data-testid="button-back">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex flex-col items-center justify-center text-center">
            <div className="flex items-center gap-2 justify-center">
              {Icon && <Icon className="w-5 h-5 text-white" />}
              <h1 className="text-xl font-bold text-white" data-testid="text-page-title">
                {title}
              </h1>
            </div>
            {subtitle && (
              <p className="text-white/80 text-sm">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex justify-end">
            {rightAction}
          </div>
        </div>
        
        {showProgress && (
          <div className="mt-3">
            <div className="bg-white/20 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-white h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            {progressText && (
              <p className="text-white/90 text-sm mt-2 text-center">
                {progressText}
              </p>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
