import type { Laptop } from "@/lib/laptops";
import { hiResImageUrl, hiResImageUrls } from "@/lib/api/image-urls";
import type { RankedLaptopPickScore } from "@/lib/api/pickscore";
import type { BackendBrand, BackendLaptop } from "@/lib/api/types";
import { formatDate } from "@/lib/utils";

/**
 * The price text for a laptop as the public pages show it (ADR-0009 Amendment
 * II). A discontinued laptop is no longer sold, so never its stored price as if
 * for sale: its last official price and date, or "No recorded price" (RM 0 is
 * never shown).
 */
export function priceLabel(raw: BackendLaptop): string {
  if (raw.status === "discontinued") {
    const rm = raw.last_official_price_rm;
    if (!rm || rm <= 0) return "No recorded price";
    const at = raw.last_official_price_at ? ` (${formatDate(raw.last_official_price_at)})` : "";
    return `Last official price: RM ${rm.toLocaleString()}${at}`;
  }
  return raw.price_rm > 0 ? `RM ${raw.price_rm.toLocaleString()}` : "Price not available";
}

/** Whether the price `priceLabel` shows is an estimate. A discontinued laptop shows
 * its last official price, which is never one. */
export function isEstimatedPrice(raw: BackendLaptop): boolean {
  return Boolean(raw.price_is_estimated) && raw.status !== "discontinued" && raw.price_rm > 0;
}

/** Used only when a laptop has no image_urls — doesn't happen in current live data, but the field isn't guaranteed. */
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=600";

/**
 * Maps the backend's raw spec-sheet `LaptopRead` onto the frontend's `Laptop` shape.
 *
 * Several `Laptop` fields (score, radar, benchmarks, badge, tags) have no backend source yet — see the "Backend integration decisions" memory.
 * They're filled with empty/neutral placeholders here, which is only safe for call sites that
 * don't render them (e.g. the /laptops browse page passes no scoreUseCase). Do not reuse this
 * adapter for a view that renders those fields without revisiting the placeholders first.
 */
export function mapBackendLaptop(
  raw: BackendLaptop,
  brand: BackendBrand | undefined,
): Laptop {
  return {
    id: raw.id,
    slug: raw.model_code,
    name: raw.product_name,
    brand: brand?.name ?? "Unknown",
    price: priceLabel(raw),
    // 0 = no price for sale, so a discontinued card is styled as unpriced.
    priceValue: raw.status === "discontinued" ? 0 : raw.price_rm,
    discontinued: raw.status === "discontinued",
    priceEstimated: isEstimatedPrice(raw),
    score: 0,
    image: raw.image_urls[0] ? hiResImageUrl(raw.image_urls[0]) : FALLBACK_IMAGE,
    images: raw.image_urls.length > 0 ? hiResImageUrls(raw.image_urls) : [FALLBACK_IMAGE],
    badge: "",
    badgeClass: "",
    specs: {
      cpu: raw.processor_model,
      ram: `${raw.ram_gb}GB`,
      display: `${raw.display_size_inch}"`,
      gpu: raw.gpu_model,
    },
    tags: [],
    radar: [0, 0, 0, 0, 0, 0],
  };
}

/**
 * Maps a pick-scores ranking row onto `Laptop` for card rendering. The
 * ranking payload is a slim projection (no spec fields), so `specs` is empty
 * and the same placeholder caveats as `mapBackendLaptop` apply, except that
 * `score` may be rendered (with scoreUseCase). `score` IS real here (the stored general-mode
 * PickScore for the ranked use case).
 */
export function mapRankedLaptop(row: RankedLaptopPickScore): Laptop {
  return {
    id: row.laptop_id,
    slug: row.laptop_id,
    name: row.product_name,
    brand: row.brand_name,
    price: row.price_rm > 0 ? `RM ${row.price_rm.toLocaleString()}` : "Price not available",
    priceValue: row.price_rm,
    priceEstimated: Boolean(row.price_is_estimated) && row.price_rm > 0,
    score: row.score,
    image: row.image_urls[0] ? hiResImageUrl(row.image_urls[0]) : FALLBACK_IMAGE,
    images: row.image_urls.length > 0 ? hiResImageUrls(row.image_urls) : [FALLBACK_IMAGE],
    badge: "",
    badgeClass: "",
    specs: {} as Laptop["specs"],
    tags: [],
    radar: [0, 0, 0, 0, 0, 0],
  };
}
