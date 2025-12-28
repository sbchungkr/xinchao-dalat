import hanMarketImage from "@assets/한시장_1766918297380.jpg";
import pinkCathedralImage from "@assets/핑크성당_1766918317369.webp";
import dragonBridgeImage from "@assets/용다리_1766918328508.jpg";
import hanRiverCruiseImage from "@assets/한강유람선_1766918333679.jpg";
import myKheBeachImage from "@assets/미케비치_1766918344466.webp";
import sonTraNightMarketImage from "@assets/선짜야시장_1766918356696.jpeg";
import linhUngPagodaImage from "@assets/영응사_1766918366938.jpg";
import baNaHillsImage from "@assets/바나힐_1766918371227.jpg";
import marbleMountainsImage from "@assets/오행산_1766918378345.jpg";
import anBangBeachImage from "@assets/안방비치_1766918383751.jpg";
import basketBoatImage from "@assets/바구니배_1766918396528.jpg";
import hoiAnOldTownImage from "@assets/호이안올드타운_1766918408887.jpg";
import lanternBoatImage from "@assets/소원배_1766918421058.jpg";
import mikazukiImage from "@assets/미카즈키온천_1766918427816.jpg";
import hotSpringParkImage from "@assets/핫스프링파크_1766918431636.jpg";
import mySonSanctuaryImage from "@assets/미선유적지_1766918441358.jpg";

export const SPOT_IMAGES_BY_ID: Record<string, string> = {
  "1": hanMarketImage,
  "2": pinkCathedralImage,
  "3": dragonBridgeImage,
  "4": hanRiverCruiseImage,
  "5": myKheBeachImage,
  "6": sonTraNightMarketImage,
  "7": linhUngPagodaImage,
  "8": baNaHillsImage,
  "9": marbleMountainsImage,
  "10": anBangBeachImage,
  "11": basketBoatImage,
  "12": hoiAnOldTownImage,
  "13": lanternBoatImage,
  "14": mikazukiImage,
  "15": hotSpringParkImage,
  "16": mySonSanctuaryImage,
};

export const DEFAULT_SPOT_IMAGE = "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=400&h=300&fit=crop";

export function getSpotImage(spotId: string): string {
  return SPOT_IMAGES_BY_ID[spotId] || DEFAULT_SPOT_IMAGE;
}
