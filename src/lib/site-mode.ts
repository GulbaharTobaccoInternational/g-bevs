/** Limit the internal presentation to completed brand pages. */
export const BRAND_PREVIEW_MODE = true;
export const activeBrands = ["milano", "chillup"] as const;
export function activeDocument(id?: string) {
  return activeBrands.some((brand) => id === brand + "-home");
}
