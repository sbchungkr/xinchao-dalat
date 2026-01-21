import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  PartyPopper,
  ExternalLink,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import type { Announcement } from "@shared/schema";

const typeConfig: Record<string, { icon: typeof AlertTriangle; color: string; bgColor: string; label: string }> = {
  urgent: { icon: AlertTriangle, color: "text-red-500", bgColor: "bg-red-500", label: "긴급" },
  warning: { icon: AlertCircle, color: "text-orange-500", bgColor: "bg-orange-500", label: "주의" },
  info: { icon: Info, color: "text-blue-500", bgColor: "bg-blue-500", label: "안내" },
  event: { icon: PartyPopper, color: "text-purple-500", bgColor: "bg-purple-500", label: "이벤트" },
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function AnnouncementPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [hideForWeek, setHideForWeek] = useState(false);
  
  const { data: announcements } = useQuery<Announcement[]>({
    queryKey: ["/api/announcements"],
  });
  
  const filteredAnnouncements = announcements?.filter((a) => {
    if (dismissedIds.has(a.id)) return false;
    
    const sessionDismissed = sessionStorage.getItem(`dismissed-announcement-${a.id}`);
    if (sessionDismissed) return false;
    
    const weekDismissed = localStorage.getItem(`week-dismissed-announcement-${a.id}`);
    if (weekDismissed) {
      const dismissedAt = parseInt(weekDismissed);
      if (Date.now() - dismissedAt < WEEK_MS) return false;
    }
    
    return true;
  }) || [];
  
  useEffect(() => {
    if (filteredAnnouncements.length > 0 && !isOpen) {
      const timer = setTimeout(() => setIsOpen(true), 500);
      return () => clearTimeout(timer);
    }
  }, [filteredAnnouncements.length]);
  
  const currentAnnouncement = filteredAnnouncements[currentIndex];
  
  const handleClose = () => {
    if (currentAnnouncement) {
      if (hideForWeek) {
        localStorage.setItem(`week-dismissed-announcement-${currentAnnouncement.id}`, Date.now().toString());
      } else {
        sessionStorage.setItem(`dismissed-announcement-${currentAnnouncement.id}`, "true");
      }
      setDismissedIds(prev => new Set(prev).add(currentAnnouncement.id));
    }
    
    setHideForWeek(false);
    
    if (currentIndex >= filteredAnnouncements.length - 1) {
      setIsOpen(false);
      setCurrentIndex(0);
    }
  };
  
  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };
  
  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(filteredAnnouncements.length - 1, prev + 1));
  };
  
  if (!currentAnnouncement) return null;
  
  const config = typeConfig[currentAnnouncement.type] || typeConfig.info;
  const TypeIcon = config.icon;
  
  const renderContent = (text: string) => {
    return text.split('\n').map((line, i) => (
      <span key={i}>
        {line}
        {i < text.split('\n').length - 1 && <br />}
      </span>
    ));
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="p-0 max-w-md overflow-hidden rounded-xl [&>button]:hidden">
        <DialogTitle className="sr-only">공지사항</DialogTitle>
        <DialogDescription className="sr-only">
          현재 활성화된 공지사항을 확인합니다.
        </DialogDescription>
        
        <Card className="border-0 shadow-lg overflow-hidden">
          <CardContent className="p-4 pb-2">
            <div className="flex items-center gap-2 mb-2">
              <Badge className={`${config.bgColor} text-white`}>
                <TypeIcon className="w-3 h-3 mr-1" />
                {config.label}
              </Badge>
            </div>
            <h3 className="font-bold text-lg text-[#1A1A1A] dark:text-[#ECEDEE]">
              {currentAnnouncement.title}
            </h3>
          </CardContent>
          
          {currentAnnouncement.imageUrl && (
            <div className="px-4">
              <img 
                src={currentAnnouncement.imageUrl} 
                alt={currentAnnouncement.title}
                className="w-full aspect-video object-cover rounded-lg"
              />
            </div>
          )}
          
          {currentAnnouncement.content && (
            <CardContent className="p-4 pt-3">
              <p className="text-sm text-[#666666] dark:text-[#999999]">
                {renderContent(currentAnnouncement.content)}
              </p>
            </CardContent>
          )}
          
          <div className="px-4 pb-2">
            <div className="flex items-center gap-1">
              {filteredAnnouncements.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    className="w-8 h-8 border-0"
                    data-testid="button-prev-announcement"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {currentIndex + 1} / {filteredAnnouncements.length}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleNext}
                    disabled={currentIndex === filteredAnnouncements.length - 1}
                    className="w-8 h-8 border-0"
                    data-testid="button-next-announcement"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          </div>
          
          <div className="p-4 pt-2 border-t bg-muted/30">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Checkbox 
                  id="hide-week" 
                  checked={hideForWeek}
                  onCheckedChange={(checked) => setHideForWeek(checked === true)}
                  data-testid="checkbox-hide-week"
                />
                <Label htmlFor="hide-week" className="text-sm text-muted-foreground cursor-pointer">
                  일주일동안 보지 않기
                </Label>
              </div>
              
              <div className="flex items-center gap-2">
                {currentAnnouncement.linkUrl && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-0"
                    onClick={() => window.open(currentAnnouncement.linkUrl!, "_blank")}
                    data-testid="button-announcement-link"
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    {currentAnnouncement.linkText || "자세히 보기"}
                  </Button>
                )}
                <Button size="sm" className="border-0" onClick={handleClose} data-testid="button-close-announcement">
                  확인
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
