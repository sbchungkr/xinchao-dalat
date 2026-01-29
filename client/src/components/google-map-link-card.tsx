import { useState, useEffect, memo } from "react";
import { MapPin, ExternalLink, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";

interface LinkPreviewData {
  title: string;
  description: string;
  image: string;
  url: string;
  finalUrl: string;
  domain: string;
}

interface GoogleMapLinkCardProps {
  url: string;
  className?: string;
}

const GoogleMapLinkCard = memo(function GoogleMapLinkCard({ url, className = "" }: GoogleMapLinkCardProps) {
  const [preview, setPreview] = useState<LinkPreviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchPreview = async () => {
      try {
        setLoading(true);
        setError(false);
        
        const response = await fetch("/api/link-preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        
        if (!response.ok) {
          throw new Error("Failed to fetch preview");
        }
        
        const data = await response.json();
        setPreview(data);
      } catch (err) {
        console.error("Link preview error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchPreview();
  }, [url]);

  const handleClick = () => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (loading) {
    return (
      <Card 
        className={`flex items-center gap-3 p-3 my-2 cursor-pointer hover-elevate ${className}`}
        onClick={handleClick}
      >
        <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center shrink-0">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="h-4 bg-muted rounded w-3/4 mb-1" />
          <div className="h-3 bg-muted rounded w-1/2" />
        </div>
      </Card>
    );
  }

  if (error || !preview) {
    return (
      <Card 
        className={`flex items-center gap-3 p-3 my-2 cursor-pointer hover-elevate ${className}`}
        onClick={handleClick}
      >
        <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center shrink-0">
          <MapPin className="w-6 h-6 text-red-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">구글 지도 링크</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            maps.app.goo.gl
            <ExternalLink className="w-3 h-3 text-blue-500" />
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card 
      className={`overflow-hidden my-2 cursor-pointer hover-elevate ${className}`}
      onClick={handleClick}
      data-testid="google-map-link-card"
    >
      <div className="flex items-center gap-3 p-3">
        <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center shrink-0">
          <MapPin className="w-6 h-6 text-red-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground line-clamp-2 mb-0.5">
            {preview.title || "구글 지도 위치"}
          </p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            {preview.domain || "maps.app.goo.gl"}
            <ExternalLink className="w-3 h-3 shrink-0 text-blue-500" />
          </p>
        </div>
      </div>
    </Card>
  );
});

export function extractGoogleMapUrls(text: string): string[] {
  const patterns = [
    /https?:\/\/maps\.app\.goo\.gl\/[a-zA-Z0-9]+/g,
    /https?:\/\/goo\.gl\/maps\/[a-zA-Z0-9]+/g,
    /https?:\/\/(www\.)?google\.(com|co\.[a-z]+)\/maps\/[^\s<>"']+/g,
  ];
  
  const urls: string[] = [];
  for (const pattern of patterns) {
    const matches = text.match(pattern);
    if (matches) {
      urls.push(...matches);
    }
  }
  
  return Array.from(new Set(urls));
}

export function replaceGoogleMapUrlsWithPlaceholder(html: string): { html: string; urls: string[] } {
  const urls: string[] = [];
  
  const patterns = [
    /(https?:\/\/maps\.app\.goo\.gl\/[a-zA-Z0-9]+)/g,
    /(https?:\/\/goo\.gl\/maps\/[a-zA-Z0-9]+)/g,
    /(https?:\/\/(www\.)?google\.(com|co\.[a-z]+)\/maps\/[^\s<>"']+)/g,
  ];
  
  let processedHtml = html;
  
  for (const pattern of patterns) {
    processedHtml = processedHtml.replace(pattern, (match) => {
      if (!urls.includes(match)) {
        urls.push(match);
      }
      const index = urls.indexOf(match);
      return `<div data-google-map-placeholder="${index}"></div>`;
    });
  }
  
  return { html: processedHtml, urls };
}

export { GoogleMapLinkCard };
