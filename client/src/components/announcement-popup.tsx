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
import { 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  PartyPopper, 
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import type { Announcement } from "@shared/schema";

const typeConfig: Record<string, { icon: typeof AlertTriangle; color: string; bgColor: string }> = {
  urgent: { icon: AlertTriangle, color: "text-red-500", bgColor: "bg-red-500" },
  warning: { icon: AlertCircle, color: "text-orange-500", bgColor: "bg-orange-500" },
  info: { icon: Info, color: "text-blue-500", bgColor: "bg-blue-500" },
  event: { icon: PartyPopper, color: "text-purple-500", bgColor: "bg-purple-500" },
};

export function AnnouncementPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  
  const { data: announcements } = useQuery<Announcement[]>({
    queryKey: ["/api/announcements"],
  });
  
  const filteredAnnouncements = announcements?.filter((a) => {
    if (dismissedIds.has(a.id)) return false;
    
    const sessionDismissed = sessionStorage.getItem(`dismissed-announcement-${a.id}`);
    if (sessionDismissed) return false;
    
    return true;
  }) || [];
  
  useEffect(() => {
    if (filteredAnnouncements.length > 0 && !isOpen) {
      const timer = setTimeout(() => setIsOpen(true), 500);
      return () => clearTimeout(timer);
    }
  }, [filteredAnnouncements.length]);
  
  const currentAnnouncement = filteredAnnouncements[currentIndex];
  
  const handleDismiss = () => {
    if (currentAnnouncement) {
      sessionStorage.setItem(`dismissed-announcement-${currentAnnouncement.id}`, "true");
      setDismissedIds(prev => new Set(prev).add(currentAnnouncement.id));
    }
    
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
  
  const handleClose = () => {
    filteredAnnouncements.forEach((a) => {
      sessionStorage.setItem(`dismissed-announcement-${a.id}`, "true");
      setDismissedIds(prev => new Set(prev).add(a.id));
    });
    setIsOpen(false);
  };
  
  if (!currentAnnouncement) return null;
  
  const config = typeConfig[currentAnnouncement.type] || typeConfig.info;
  const TypeIcon = config.icon;
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="p-0 max-w-md overflow-hidden rounded-xl">
        <DialogTitle className="sr-only">공지사항</DialogTitle>
        <DialogDescription className="sr-only">
          현재 활성화된 공지사항을 확인합니다.
        </DialogDescription>
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 z-10 bg-black/30 hover:bg-black/50 text-white rounded-full w-8 h-8 border-0"
          onClick={handleClose}
          data-testid="button-close-announcement"
        >
          <X className="h-4 w-4" />
        </Button>
        
        <Card className="border-0 shadow-lg overflow-hidden">
          {currentAnnouncement.imageUrl ? (
            <div className="aspect-[3/4] relative bg-muted">
              <img 
                src={currentAnnouncement.imageUrl} 
                alt={currentAnnouncement.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              
              <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                <Badge className={`${config.bgColor} text-white mb-2`}>
                  <TypeIcon className="w-3 h-3 mr-1" />
                  {currentAnnouncement.type === "urgent" && "긴급"}
                  {currentAnnouncement.type === "warning" && "주의"}
                  {currentAnnouncement.type === "info" && "안내"}
                  {currentAnnouncement.type === "event" && "이벤트"}
                </Badge>
                <h3 className="font-bold text-lg mb-1">{currentAnnouncement.title}</h3>
                {currentAnnouncement.content && (
                  <p className="text-sm text-white/90 line-clamp-2">{currentAnnouncement.content}</p>
                )}
              </div>
            </div>
          ) : (
            <CardContent className="p-6">
              <Badge className={`${config.bgColor} text-white mb-3`}>
                <TypeIcon className="w-3 h-3 mr-1" />
                {currentAnnouncement.type === "urgent" && "긴급"}
                {currentAnnouncement.type === "warning" && "주의"}
                {currentAnnouncement.type === "info" && "안내"}
                {currentAnnouncement.type === "event" && "이벤트"}
              </Badge>
              <h3 className="font-bold text-lg text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">
                {currentAnnouncement.title}
              </h3>
              {currentAnnouncement.content && (
                <p className="text-sm text-[#666666] dark:text-[#999999]">
                  {currentAnnouncement.content}
                </p>
              )}
            </CardContent>
          )}
          
          <div className="p-4 flex items-center justify-between bg-muted/30">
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
              <Button size="sm" className="border-0" onClick={handleDismiss} data-testid="button-dismiss-announcement">
                확인
              </Button>
            </div>
          </div>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
