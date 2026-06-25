import { pdf } from "@react-pdf/renderer";
import * as htmlToImage from "html-to-image";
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

function formatFullDate(dateStr: string): string {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}.${month}.${day}`;
}

export async function exportToImage(
  element: HTMLElement,
  itinerary: UserItinerary
): Promise<void> {
  const scrollViewport = element.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement | null;
  const contentContainer = scrollViewport?.firstElementChild as HTMLElement | null;
  const targetElement = contentContainer || scrollViewport || element;
  
  const originalStyles: { el: HTMLElement; styles: Record<string, string> }[] = [];
  
  const elementsToFix = [element, scrollViewport, contentContainer].filter(Boolean) as HTMLElement[];
  elementsToFix.forEach(el => {
    const saved = {
      el,
      styles: {
        height: el.style.height,
        maxHeight: el.style.maxHeight,
        overflow: el.style.overflow,
        position: el.style.position,
      }
    };
    originalStyles.push(saved);
    el.style.height = "auto";
    el.style.maxHeight = "none";
    el.style.overflow = "visible";
  });
  
  await new Promise(resolve => setTimeout(resolve, 50));
  
  const headerHeight = 90;
  const footerHeight = 50;
  const padding = 24;
  const contentWidth = targetElement.scrollWidth;
  const contentHeight = targetElement.scrollHeight;
  
  const totalWidth = contentWidth + padding * 2;
  const totalHeight = contentHeight + headerHeight + footerHeight + padding;
  
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    originalStyles.forEach(({ el, styles }) => {
      Object.assign(el.style, styles);
    });
    throw new Error("Canvas not supported");
  }
  
  const scale = 2;
  canvas.width = totalWidth * scale;
  canvas.height = totalHeight * scale;
  ctx.scale(scale, scale);
  
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, totalWidth, totalHeight);
  
  ctx.fillStyle = "#1E3A5F";
  ctx.font = "bold 22px 'Noto Sans KR', Arial, sans-serif";
  const titleText = itinerary.name;
  ctx.fillText(titleText, padding, padding + 28);
  
  ctx.fillStyle = "#666666";
  ctx.font = "14px 'Noto Sans KR', Arial, sans-serif";
  const tripDurationText = `${itinerary.nights}박 ${itinerary.days}일 달랏 여행`;
  ctx.fillText(tripDurationText, padding, padding + 55);
  
  if (itinerary.startDate && itinerary.endDate) {
    const tripDurationWidth = ctx.measureText(tripDurationText).width;
    ctx.fillStyle = "#666666";
    ctx.font = "14px 'Noto Sans KR', Arial, sans-serif";
    ctx.fillText(
      ` | ${formatFullDate(itinerary.startDate)} ~ ${formatFullDate(itinerary.endDate)}`,
      padding + tripDurationWidth,
      padding + 55
    );
  }
  
  ctx.strokeStyle = "#1E3A5F";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padding, headerHeight);
  ctx.lineTo(totalWidth - padding, headerHeight);
  ctx.stroke();
  
  ctx.fillStyle = "#1E3A5F";
  ctx.font = "12px 'Noto Sans KR', Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("달랏여행의 모든것 씬짜오 달랏(xinchao.co.kr)", totalWidth - padding, headerHeight - 5);
  ctx.textAlign = "left";
  
  try {
    const dataUrl = await htmlToImage.toPng(targetElement, {
      backgroundColor: "#FFFFFF",
      pixelRatio: scale,
      skipFonts: true,
      cacheBust: true,
      width: contentWidth,
      height: contentHeight,
    });
    
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = dataUrl;
    });
    
    ctx.drawImage(img, padding, headerHeight + 10, contentWidth, contentHeight);
  } catch (err) {
    console.error("Content capture error:", err);
  }
  
  originalStyles.forEach(({ el, styles }) => {
    Object.assign(el.style, styles);
  });
  
  const footerY = totalHeight - padding;
  ctx.fillStyle = "#E0E0E0";
  ctx.fillRect(padding, footerY - 20, totalWidth - padding * 2, 1);
  
  ctx.fillStyle = "#1E3A5F";
  ctx.font = "12px 'Noto Sans KR', Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("달랏여행의 시작 신짜오 달랏 (xinchao.co.kr)", totalWidth - padding, footerY);
  
  canvas.toBlob((blob) => {
    if (blob) {
      const fileName = `${itinerary.name.replace(/\s+/g, "_")}_일정표.png`;
      saveAs(blob, fileName);
    }
  }, "image/png", 1.0);
}
