import { ArrowLeft, LucideIcon } from "lucide-react";
import { Link } from "wouter";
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
  showBack?: boolean;
  onBack?: () => void;
}

export function PageHeader({ 
  title, 
  subtitle, 
  icon: Icon,
  rightAction,
  showProgress,
  progress = 0,
  progressText,
  showBack,
  onBack
}: PageHeaderProps) {
  const { primaryColor } = useTheme();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (showBack && window.history.length > 1) {
      window.history.back();
    }
  };

  const BackButton = (
    <button 
      className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center transition-opacity hover:bg-white/30 border-0"
      data-testid="button-back"
      onClick={handleBack}
    >
      <ArrowLeft className="w-5 h-5 text-white" />
    </button>
  );

  return (
    <header 
      className="px-4 py-2 sticky top-0 z-40"
      style={{ backgroundColor: primaryColor }}
    >
      <div className="max-w-lg mx-auto">
        <div className="grid grid-cols-[40px_1fr_40px] items-center gap-2">
          {(onBack || showBack) ? (
            BackButton
          ) : (
            <Link href="/">
              {BackButton}
            </Link>
          )}
          <div className="flex flex-col items-center justify-center text-center">
            <div className="flex items-center gap-2 justify-center">
              {Icon && <Icon className="w-5 h-5 text-white" />}
              <h1 className="text-lg font-bold text-white" data-testid="text-page-title">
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
