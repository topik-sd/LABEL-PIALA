// Shared vector paths (normalized around 0,0 or standard bounding boxes)
// Used identically by both SVG Live Preview and 300/600 DPI Canvas 2D exporter.

/** 5-point star centered at (0,0) with outer radius 10 and inner radius 4.2 */
export const STAR_PATH =
  'M 0 -10 L 2.47 -3.4 L 9.51 -3.09 L 3.99 1.3 L 5.88 8.09 L 0 4.2 L -5.88 8.09 L -3.99 1.3 L -9.51 -3.09 L -2.47 -3.4 Z';

/** Royal 4-point sparkle diamond centered at (0,0) */
export const DIAMOND_SPARK_PATH =
  'M 0 -8 Q 1.2 -1.2 8 0 Q 1.2 1.2 0 8 Q -1.2 1.2 -8 0 Q -1.2 -1.2 0 -8 Z';

/** Classic Trophy Cup centered around x=0, y=-45..+45 (height ~90, width ~88) */
export const TROPHY_BODY_PATH =
  'M -25 -36 L 25 -36 L 22 -8 C 20 8 11 16 5 20 L 5 30 L 14 34 L 14 39 L -14 39 L -14 34 L -5 30 L -5 20 C -11 16 -20 8 -22 -8 Z';

export const TROPHY_LEFT_HANDLE_PATH =
  'M -24 -31 C -38 -31 -41 -14 -33 -4 C -28 2 -21 3 -17 1 L -18 -4 C -22 -3 -26 -5 -29 -9 C -33 -15 -31 -25 -24 -25 Z';

export const TROPHY_RIGHT_HANDLE_PATH =
  'M 24 -31 C 38 -31 41 -14 33 -4 C 28 2 21 3 17 1 L 18 -4 C 22 -3 26 -5 29 -9 C 33 -15 31 -25 24 -25 Z';

export const TROPHY_PEDESTAL_PATH =
  'M -20 40 L 20 40 L 23 47 L -23 47 Z';

/** Royal Crown centered around x=0, y=-22..+18 */
export const CROWN_PATH =
  'M -32 14 L -37 -12 L -19 1 L 0 -20 L 19 1 L 37 -12 L 32 14 Z M -33 17 L 33 17 L 31 22 L -31 22 Z';

/** Left Laurel Branch (mirror horizontally for right branch) */
export const LAUREL_LEAF_PATHS: string[] = [
  'M -14 26 C -26 22 -33 14 -32 5 C -23 9 -17 16 -14 26 Z',
  'M -22 14 C -36 8 -43 -2 -40 -12 C -30 -7 -24 3 -22 14 Z',
  'M -27 -2 C -40 -10 -45 -22 -39 -31 C -30 -25 -26 -13 -27 -2 Z',
  'M -27 -18 C -37 -27 -39 -39 -31 -46 C -24 -38 -23 -27 -27 -18 Z',
  'M -21 -33 C -27 -43 -26 -53 -17 -56 C -13 -48 -15 -39 -21 -33 Z',
];

/** Corner Scroll Ornament (drawn at top-left origin 0,0 pointing inward, flipped for 4 corners) */
export const CORNER_SCROLL_PATH =
  'M 0 38 L 0 0 L 38 0 M 0 22 C 12 22 22 12 22 0 M 8 8 L 15 15';

/** Modern Geometric Trophy silhouette */
export const MODERN_TROPHY_PATH =
  'M -22 -32 L 22 -32 L 18 -4 C 16 10 8 17 3 20 L 3 31 L 15 35 L 15 40 L -15 40 L -15 35 L -3 31 L -3 20 C -8 17 -16 10 -18 -4 Z';

/** Ribbon / Crest Banner for JUARA */
export function buildCrestBannerPath(x: number, y: number, w: number, h: number): string {
  const cut = 14;
  return `M ${x + cut} ${y} L ${x + w - cut} ${y} L ${x + w} ${y + cut} L ${x + w} ${
    y + h - cut
  } L ${x + w - cut} ${y + h} L ${x + cut} ${y + h} L ${x} ${y + h - cut} L ${x} ${
    y + cut
  } Z`;
}
