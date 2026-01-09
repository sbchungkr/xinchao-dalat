import { pdf } from "@react-pdf/renderer";
import { toPng } from "html-to-image";
import { saveAs } from "file-saver";
import type { UserItinerary } from "@/lib/itinerary-storage";

function formatFullDate(dateStr: string): string {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}.${month}.${day}`;
}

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
  const wrapper = document.createElement("div");
  wrapper.style.position = "absolute";
  wrapper.style.left = "-9999px";
  wrapper.style.top = "0";
  wrapper.style.backgroundColor = "#FFFFFF";
  wrapper.style.padding = "20px";
  wrapper.style.fontFamily = "'Noto Sans KR', sans-serif";
  document.body.appendChild(wrapper);
  
  const header = document.createElement("div");
  header.style.marginBottom = "16px";
  header.style.paddingBottom = "12px";
  header.style.borderBottom = "2px solid #1E3A5F";
  
  const titleEl = document.createElement("h1");
  titleEl.textContent = itinerary.name;
  titleEl.style.fontSize = "24px";
  titleEl.style.fontWeight = "700";
  titleEl.style.color = "#1E3A5F";
  titleEl.style.margin = "0 0 4px 0";
  header.appendChild(titleEl);
  
  const subtitleEl = document.createElement("p");
  subtitleEl.textContent = `${itinerary.nights}박 ${itinerary.days}일 다낭 여행`;
  subtitleEl.style.fontSize = "14px";
  subtitleEl.style.color = "#666666";
  subtitleEl.style.margin = "0 0 4px 0";
  header.appendChild(subtitleEl);
  
  if (itinerary.startDate && itinerary.endDate) {
    const dateEl = document.createElement("p");
    dateEl.textContent = `${formatFullDate(itinerary.startDate)} ~ ${formatFullDate(itinerary.endDate)}`;
    dateEl.style.fontSize = "13px";
    dateEl.style.color = "#333333";
    dateEl.style.margin = "0";
    header.appendChild(dateEl);
  }
  
  wrapper.appendChild(header);
  
  const scrollViewport = element.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement | null;
  const contentToClone = scrollViewport || element;
  const clonedContent = contentToClone.cloneNode(true) as HTMLElement;
  
  clonedContent.style.height = "auto";
  clonedContent.style.maxHeight = "none";
  clonedContent.style.overflow = "visible";
  clonedContent.style.position = "static";
  
  const allElements = clonedContent.querySelectorAll("*") as NodeListOf<HTMLElement>;
  allElements.forEach((el) => {
    if (el.style) {
      if (el.style.height && el.style.height.includes("calc")) {
        el.style.height = "auto";
      }
      if (el.style.maxHeight) {
        el.style.maxHeight = "none";
      }
      if (el.style.overflow === "hidden" || el.style.overflow === "scroll" || el.style.overflow === "auto") {
        el.style.overflow = "visible";
      }
    }
    const computed = window.getComputedStyle(el);
    if (computed.overflow === "hidden" || computed.overflow === "scroll" || computed.overflow === "auto") {
      el.style.overflow = "visible";
    }
    if (computed.maxHeight !== "none") {
      el.style.maxHeight = "none";
    }
  });
  
  wrapper.appendChild(clonedContent);
  
  const footer = document.createElement("div");
  footer.style.marginTop = "20px";
  footer.style.paddingTop = "12px";
  footer.style.borderTop = "1px solid #E0E0E0";
  footer.style.textAlign = "right";
  footer.style.fontSize = "12px";
  footer.style.color = "#1E3A5F";
  footer.textContent = "다낭여행의 시작 신짜오 다낭 (xinchao.co.kr)";
  wrapper.appendChild(footer);
  
  await new Promise(resolve => setTimeout(resolve, 100));
  
  try {
    const dataUrl = await toPng(wrapper, {
      quality: 1.0,
      pixelRatio: 2,
      backgroundColor: "#FFFFFF",
      skipFonts: true,
    });
    
    const fileName = `${itinerary.name.replace(/\s+/g, "_")}_일정표.png`;
    saveAs(dataUrl, fileName);
  } finally {
    document.body.removeChild(wrapper);
  }
}
