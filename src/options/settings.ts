export type Corner = "bottom-right" | "bottom-left" | "top-right" | "top-left";

export interface Settings {
  enabled: boolean;
  size: number;
  corner: Corner;
}

export const DEFAULT_SETTINGS: Settings = { enabled: true, size: 240, corner: "bottom-right" };

export const MIN_SIZE = 120;
export const MAX_SIZE = 600;

const CORNERS: readonly Corner[] = ["bottom-right", "bottom-left", "top-right", "top-left"];

/** Merge untrusted stored values over the defaults; invalid fields fall back. */
export function normalizeSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const size =
    typeof r.size === "number" && Number.isFinite(r.size)
      ? Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.round(r.size)))
      : DEFAULT_SETTINGS.size;
  return {
    enabled: typeof r.enabled === "boolean" ? r.enabled : DEFAULT_SETTINGS.enabled,
    size,
    corner: CORNERS.includes(r.corner as Corner) ? (r.corner as Corner) : DEFAULT_SETTINGS.corner,
  };
}

/** Top-left position of a box of `size` placed in `corner` of the viewport. */
export function cornerPosition(corner: Corner, size: number, vw: number, vh: number): { x: number; y: number } {
  const m = 20;
  return {
    x: corner.endsWith("right") ? Math.max(0, vw - size - m) : m,
    y: corner.startsWith("bottom") ? Math.max(0, vh - size - m) : m,
  };
}

export async function loadSettings(): Promise<Settings> {
  return normalizeSettings(await chrome.storage.sync.get(null));
}

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  await chrome.storage.sync.set(patch);
}
