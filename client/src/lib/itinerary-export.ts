import { pdf } from "@react-pdf/renderer";
import { toPng } from "html-to-image";
import { saveAs } from "file-saver";
import type { UserItinerary } from "@/lib/itinerary-storage";

export async function exportToPdf(itinerary: UserItinerary): Promise<void> {
  const { ItineraryPdfDocument } = await import("@/components/pdf/ItineraryPdfDocument");
  const { createElement } = await import("react");
  const doc = createElement(ItineraryPdfDocument, { itinerary });
  const blob = await pdf(doc as any).toBlob();
  const fileName = `${itinerary.name.replace(/\s+/g, "_")}_일정표.pdf`;
  saveAs(blob, fileName);
}

export async function exportToImage(
  element: HTMLElement,
  itinerary: UserItinerary
): Promise<void> {
  const originalStyle = {
    height: element.style.height,
    maxHeight: element.style.maxHeight,
    overflow: element.style.overflow,
  };
  
  element.style.height = "auto";
  element.style.maxHeight = "none";
  element.style.overflow = "visible";
  
  const scrollArea = element.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement | null;
  const scrollAreaOriginalStyle = scrollArea ? {
    height: scrollArea.style.height,
    maxHeight: scrollArea.style.maxHeight,
    overflow: scrollArea.style.overflow,
  } : null;
  
  if (scrollArea) {
    scrollArea.style.height = "auto";
    scrollArea.style.maxHeight = "none";
    scrollArea.style.overflow = "visible";
  }
  
  try {
    const dataUrl = await toPng(element, {
      quality: 1.0,
      pixelRatio: 2,
      backgroundColor: "#FFFFFF",
      style: {
        transform: "scale(1)",
        transformOrigin: "top left",
      },
    });
    
    const fileName = `${itinerary.name.replace(/\s+/g, "_")}_일정표.png`;
    saveAs(dataUrl, fileName);
  } finally {
    element.style.height = originalStyle.height;
    element.style.maxHeight = originalStyle.maxHeight;
    element.style.overflow = originalStyle.overflow;
    
    if (scrollArea && scrollAreaOriginalStyle) {
      scrollArea.style.height = scrollAreaOriginalStyle.height;
      scrollArea.style.maxHeight = scrollAreaOriginalStyle.maxHeight;
      scrollArea.style.overflow = scrollAreaOriginalStyle.overflow;
    }
  }
}
