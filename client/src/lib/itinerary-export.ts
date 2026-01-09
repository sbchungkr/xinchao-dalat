import { pdf } from "@react-pdf/renderer";
import * as htmlToImage from "html-to-image";
import { saveAs } from "file-saver";
import type { UserItinerary } from "@/lib/itinerary-storage";

const A4_LANDSCAPE_WIDTH = 1123;
const A4_LANDSCAPE_HEIGHT = 794;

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
  
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const headerHeight = 110;
  const footerHeight = 40;
  const padding = 30;
  const dateGap = 20;
  
  const contentWidth = targetElement.scrollWidth;
  const contentHeight = targetElement.scrollHeight;
  
  const availableWidth = A4_LANDSCAPE_WIDTH - padding * 2;
  const availableHeight = A4_LANDSCAPE_HEIGHT - headerHeight - footerHeight - padding;
  
  const scaleX = availableWidth / contentWidth;
  const scaleY = availableHeight / contentHeight;
  const scale = Math.min(scaleX, scaleY, 1);
  
  const scaledContentWidth = contentWidth * scale;
  const scaledContentHeight = contentHeight * scale;
  
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    originalStyles.forEach(({ el, styles }) => {
      Object.assign(el.style, styles);
    });
    throw new Error("Canvas not supported");
  }
  
  const pixelRatio = 2;
  canvas.width = A4_LANDSCAPE_WIDTH * pixelRatio;
  canvas.height = A4_LANDSCAPE_HEIGHT * pixelRatio;
  ctx.scale(pixelRatio, pixelRatio);
  
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, A4_LANDSCAPE_WIDTH, A4_LANDSCAPE_HEIGHT);
  
  ctx.fillStyle = "#1E3A5F";
  ctx.font = "bold 24px 'Noto Sans KR', Arial, sans-serif";
  ctx.fillText(itinerary.name, padding, padding + 28);
  
  ctx.fillStyle = "#666666";
  ctx.font = "14px 'Noto Sans KR', Arial, sans-serif";
  ctx.fillText(`${itinerary.nights}박 ${itinerary.days}일 다낭 여행`, padding, padding + 52);
  
  if (itinerary.startDate && itinerary.endDate) {
    ctx.fillStyle = "#333333";
    ctx.font = "13px 'Noto Sans KR', Arial, sans-serif";
    ctx.fillText(
      `${formatFullDate(itinerary.startDate)} ~ ${formatFullDate(itinerary.endDate)}`,
      padding,
      padding + 72
    );
  }
  
  const dividerY = padding + 72 + dateGap;
  ctx.strokeStyle = "#1E3A5F";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padding, dividerY);
  ctx.lineTo(A4_LANDSCAPE_WIDTH - padding, dividerY);
  ctx.stroke();
  
  try {
    const dataUrl = await htmlToImage.toPng(targetElement, {
      backgroundColor: "#FFFFFF",
      pixelRatio: 2,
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
    
    const contentStartY = dividerY + 10;
    const contentX = padding + (availableWidth - scaledContentWidth) / 2;
    
    ctx.drawImage(img, contentX, contentStartY, scaledContentWidth, scaledContentHeight);
  } catch (err) {
    console.error("Content capture error:", err);
  }
  
  originalStyles.forEach(({ el, styles }) => {
    Object.assign(el.style, styles);
  });
  
  const footerY = A4_LANDSCAPE_HEIGHT - padding;
  ctx.fillStyle = "#E0E0E0";
  ctx.fillRect(padding, footerY - 20, A4_LANDSCAPE_WIDTH - padding * 2, 1);
  
  ctx.fillStyle = "#1E3A5F";
  ctx.font = "12px 'Noto Sans KR', Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("다낭여행의 시작 신짜오 다낭 (xinchao.co.kr)", A4_LANDSCAPE_WIDTH - padding, footerY);
  
  canvas.toBlob((blob) => {
    if (blob) {
      const fileName = `${itinerary.name.replace(/\s+/g, "_")}_일정표.png`;
      saveAs(blob, fileName);
    }
  }, "image/png", 1.0);
}
