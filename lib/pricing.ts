import {
  FRAME_MATERIALS,
  GLASS_TYPES,
  WINDOW_TYPES,
  type FrameMaterial,
  type GlassType,
  type WindowType,
} from "./constants";

const BASE_RATES: Record<FrameMaterial, Record<GlassType, number>> = {
  uPVC: {
    "Single Glazed": 550,
    "Double Glazed": 720,
    "Tinted / Acoustic": 880,
  },
  "Thermal-Break Aluminum": {
    "Single Glazed": 820,
    "Double Glazed": 990,
    "Tinted / Acoustic": 1180,
  },
  "Timber-Clad": {
    "Single Glazed": 1050,
    "Double Glazed": 1250,
    "Tinted / Acoustic": 1480,
  },
};

const TYPE_MULTIPLIER: Record<WindowType, number> = {
  Sliding: 1,
  Casement: 1.05,
  "Tilt & Turn": 1.12,
  "Bay Window": 1.2,
  "French Door": 1.1,
};

/**
 * Returns a staff-editable rate suggestion per square foot for a window
 * configuration. Values are rounded to the nearest ₹10.
 */
export function suggestRate(
  frameMaterial: string,
  glassType: string,
  windowType: string,
): number {
  const frame = (FRAME_MATERIALS as readonly string[]).includes(frameMaterial)
    ? (frameMaterial as FrameMaterial)
    : "uPVC";
  const glass = (GLASS_TYPES as readonly string[]).includes(glassType)
    ? (glassType as GlassType)
    : "Double Glazed";
  const type = (WINDOW_TYPES as readonly string[]).includes(windowType)
    ? (windowType as WindowType)
    : "Sliding";

  const raw = BASE_RATES[frame][glass] * TYPE_MULTIPLIER[type];
  return Math.round(raw / 10) * 10;
}
