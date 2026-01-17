import hanMarketImage from "@assets/thumbnails/한시장_1766918297380_thumb.webp";
import pinkCathedralImage from "@assets/thumbnails/핑크성당_1766918317369_thumb.webp";
import dragonBridgeImage from "@assets/thumbnails/용다리_1766918328508_thumb.webp";
import hanRiverCruiseImage from "@assets/thumbnails/한강유람선_1766918333679_thumb.webp";
import myKheBeachImage from "@assets/thumbnails/미케비치_1766918344466_thumb.webp";
import sonTraNightMarketImage from "@assets/thumbnails/선짜야시장_1766918356696_thumb.webp";
import linhUngPagodaImage from "@assets/thumbnails/영응사_1766918366938_thumb.webp";
import baNaHillsImage from "@assets/thumbnails/바나힐_1766918371227_thumb.webp";
import marbleMountainsImage from "@assets/thumbnails/오행산_1766918378345_thumb.webp";
import anBangBeachImage from "@assets/thumbnails/안방비치_1766918383751_thumb.webp";
import basketBoatImage from "@assets/thumbnails/바구니배_1766918396528_thumb.webp";
import hoiAnOldTownImage from "@assets/thumbnails/호이안올드타운_1766918408887_thumb.webp";
import lanternBoatImage from "@assets/thumbnails/소원배_1766918421058_thumb.webp";
import mikazukiImage from "@assets/thumbnails/미카즈키온천_1766918427816_thumb.webp";
import hotSpringParkImage from "@assets/thumbnails/핫스프링파크_1766918431636_thumb.webp";
import mySonSanctuaryImage from "@assets/thumbnails/미선유적지_1766918441358_thumb.webp";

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
