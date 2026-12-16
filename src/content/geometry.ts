export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Size {
  w: number;
  h: number;
}

export const MIN_SIZE: Size = { w: 120, h: 120 };

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** Keep a rect fully inside bounds, shrinking it to bounds if it is larger. Never below min. */
export function fitRect(rect: Rect, bounds: Size, min: Size = MIN_SIZE): Rect {
  const w = clamp(rect.w, min.w, Math.max(min.w, bounds.w));
  const h = clamp(rect.h, min.h, Math.max(min.h, bounds.h));
  return {
    w,
    h,
    x: clamp(rect.x, 0, Math.max(0, bounds.w - w)),
    y: clamp(rect.y, 0, Math.max(0, bounds.h - h)),
  };
}

export function dragRect(start: Rect, dx: number, dy: number, bounds: Size): Rect {
  return fitRect({ ...start, x: start.x + dx, y: start.y + dy }, bounds);
}

/** Resize from the bottom-right corner, keeping the top-left corner fixed. */
export function resizeRect(start: Rect, dx: number, dy: number, bounds: Size): Rect {
  return fitRect({ ...start, w: start.w + dx, h: start.h + dy }, bounds);
}
