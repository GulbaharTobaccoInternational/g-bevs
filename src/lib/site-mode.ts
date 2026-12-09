import { sippyProductOrder } from "./sippy-catalog";

export const BRAND_PREVIEW_MODE = true;
export const activeBrands = ["milano", "chillup", "sippy"] as const;
export function activeDocument(id?: string) {
  return (
    !!id &&
    (activeBrands.some((brand) => id === brand + "-home") ||
      sippyProductOrder.includes(id))
  );
}
