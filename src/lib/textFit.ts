import type { LabelData } from '../types/label';
import type { LabelTemplateConfig } from './templates';

export const LABEL_VIEWBOX_W = 650; // 65.0 mm (10 units = 1 mm)
export const LABEL_VIEWBOX_H = 750; // 75.0 mm (10 units = 1 mm)

export interface FittedTextBlock {
  lines: string[];
  fontSize: number;
  lineHeight: number;
  totalHeight: number;
  fontFamily: string;
  fontWeight: string;
  letterSpacing: number;
}

export interface ComputedLabelLayout {
  hasLogo: boolean;
  ornamentY: number;
  ornamentScale: number;
  logoCenterY: number;
  logoRadius: number;
  topDividerY: number;
  juaraCenterY: number;
  juaraBoxY: number;
  juaraBoxH: number;
  juaraBlock: FittedTextBlock;
  midDividerY: number;
  schoolY: number;
  schoolBlock: FittedTextBlock;
  competitionY: number;
  competitionBlock: FittedTextBlock;
  noteY: number;
  noteBlock: FittedTextBlock | null;
  bottomDividerY: number;
  yearY: number;
  yearBlock: FittedTextBlock;
}

let measureCanvas: HTMLCanvasElement | null = null;

function getMeasureContext(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!measureCanvas) {
    measureCanvas = document.createElement('canvas');
  }
  return measureCanvas.getContext('2d');
}

function measureTextWidth(
  text: string,
  fontSize: number,
  fontFamily: string,
  fontWeight: string,
  letterSpacing = 0
): number {
  const ctx = getMeasureContext();
  if (!ctx) {
    return text.length * fontSize * 0.62 + Math.max(0, text.length - 1) * letterSpacing;
  }
  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  const rawWidth = ctx.measureText(text).width;
  const extraSpacing = Math.max(0, text.length - 1) * letterSpacing;
  return rawWidth + extraSpacing;
}

function wrapTextToWidth(
  text: string,
  fontSize: number,
  fontFamily: string,
  fontWeight: string,
  maxWidth: number,
  letterSpacing = 0
): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return [];

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    const width = measureTextWidth(candidate, fontSize, fontFamily, fontWeight, letterSpacing);
    if (width <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      // If a single word is wider than maxWidth, split characters cleanly
      if (measureTextWidth(word, fontSize, fontFamily, fontWeight, letterSpacing) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          const testChunk = chunk + ch;
          if (
            chunk &&
            measureTextWidth(testChunk, fontSize, fontFamily, fontWeight, letterSpacing) > maxWidth
          ) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk = testChunk;
          }
        }
        currentLine = chunk;
      } else {
        currentLine = word;
      }
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

export function fitTextBlock(opts: {
  text: string;
  fontFamily: string;
  fontWeight: string;
  maxWidth: number;
  maxHeight: number;
  maxFontSize: number;
  minFontSize: number;
  maxLines: number;
  lineHeightRatio?: number;
  letterSpacing?: number;
  preferSingleLine?: boolean;
}): FittedTextBlock {
  const lineHeightRatio = opts.lineHeightRatio ?? 1.24;
  const letterSpacing = opts.letterSpacing ?? 0;
  const normalized = opts.text.trim().replace(/\s+/g, ' ');

  if (!normalized) {
    return {
      lines: [],
      fontSize: opts.minFontSize,
      lineHeight: opts.minFontSize * lineHeightRatio,
      totalHeight: 0,
      fontFamily: opts.fontFamily,
      fontWeight: opts.fontWeight,
      letterSpacing,
    };
  }

  // Try single line first if preferSingleLine is true and down to minFontSize * 0.9
  if (opts.preferSingleLine) {
    for (let size = opts.maxFontSize; size >= opts.minFontSize; size -= 1) {
      const w = measureTextWidth(normalized, size, opts.fontFamily, opts.fontWeight, letterSpacing);
      if (w <= opts.maxWidth && size * lineHeightRatio <= opts.maxHeight) {
        return {
          lines: [normalized],
          fontSize: size,
          lineHeight: size * lineHeightRatio,
          totalHeight: size * lineHeightRatio,
          fontFamily: opts.fontFamily,
          fontWeight: opts.fontWeight,
          letterSpacing,
        };
      }
    }
  }

  for (let size = opts.maxFontSize; size >= opts.minFontSize; size -= 1) {
    const lines = wrapTextToWidth(
      normalized,
      size,
      opts.fontFamily,
      opts.fontWeight,
      opts.maxWidth,
      letterSpacing
    );
    const lineHeight = size * lineHeightRatio;
    const totalHeight = lines.length * lineHeight;
    if (lines.length <= opts.maxLines && totalHeight <= opts.maxHeight) {
      return {
        lines,
        fontSize: size,
        lineHeight,
        totalHeight,
        fontFamily: opts.fontFamily,
        fontWeight: opts.fontWeight,
        letterSpacing,
      };
    }
  }

  // Fallback at minimum font size
  const fallbackLines = wrapTextToWidth(
    normalized,
    opts.minFontSize,
    opts.fontFamily,
    opts.fontWeight,
    opts.maxWidth,
    letterSpacing
  );
  const clampedLines = fallbackLines.slice(0, opts.maxLines);
  const lineHeight = opts.minFontSize * lineHeightRatio;
  return {
    lines: clampedLines,
    fontSize: opts.minFontSize,
    lineHeight,
    totalHeight: clampedLines.length * lineHeight,
    fontFamily: opts.fontFamily,
    fontWeight: opts.fontWeight,
    letterSpacing,
  };
}

export function formatYearDisplay(rawYear: string): string {
  const trimmed = rawYear.trim();
  if (!trimmed) return 'TAHUN 2026';
  if (/^tahun\b/i.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  return `TAHUN ${trimmed.toUpperCase()}`;
}

export function computeLabelLayout(
  data: LabelData,
  template: LabelTemplateConfig
): ComputedLabelLayout {
  const hasLogo = Boolean(data.logoDataUrl);
  const isInnerPanel = template.hasInnerPanel;
  const maxContentWidth = isInnerPanel ? 470 : 504;

  // 1. Top ornament & logo geometry
  const ornamentY = template.hasTopBand ? 52 : isInnerPanel ? 74 : 68;
  const ornamentScale = hasLogo ? 0.64 : 0.98;
  const logoCenterY = hasLogo ? (template.hasTopBand ? 142 : 162) : 0;
  const logoRadius = hasLogo ? 33 : 0;
  const topDividerY = hasLogo ? 210 : template.hasTopBand ? 186 : 196;

  // 2. JUARA Block (most prominent element)
  const juaraBoxY = topDividerY + 14;
  const juaraBoxH = template.juaraBoxBg ? 74 : 70;
  const juaraMaxW = template.juaraBoxBg ? 446 : maxContentWidth;
  const juaraBlock = fitTextBlock({
    text: data.tingkatJuara.toUpperCase(),
    fontFamily: template.fontJuara,
    fontWeight: '800',
    maxWidth: juaraMaxW,
    maxHeight: 68,
    maxFontSize: 52,
    minFontSize: 22,
    maxLines: 2,
    lineHeightRatio: 1.12,
    letterSpacing: 1.4,
    preferSingleLine: true,
  });

  const juaraCenterY = juaraBoxY + juaraBoxH / 2;
  const midDividerY = juaraBoxY + juaraBoxH + 16;

  // 3. Middle zone: Nama Sekolah + Judul Lomba + Keterangan Tambahan
  const midStartY = midDividerY + 20;
  const bottomDividerY = isInnerPanel ? 624 : 636;
  const midMaxAvailable = bottomDividerY - 16 - midStartY;

  const schoolText = (data.namaSekolah.trim() || 'NAMA SEKOLAH').toUpperCase();
  const competitionText = (data.judulLomba.trim() || 'JUDUL LOMBA').toUpperCase();
  const noteText = data.keterangan.trim();
  const hasNote = noteText.length > 0;

  let schoolBlock = fitTextBlock({
    text: schoolText,
    fontFamily: template.fontSchool,
    fontWeight: '700',
    maxWidth: maxContentWidth,
    maxHeight: hasNote ? 105 : 126,
    maxFontSize: 30,
    minFontSize: 15,
    maxLines: 3,
    lineHeightRatio: 1.24,
    letterSpacing: 0.7,
  });

  let competitionBlock = fitTextBlock({
    text: competitionText,
    fontFamily: template.fontCompetition,
    fontWeight: '700',
    maxWidth: maxContentWidth,
    maxHeight: hasNote ? 92 : 112,
    maxFontSize: 23,
    minFontSize: 13,
    maxLines: 3,
    lineHeightRatio: 1.26,
    letterSpacing: 0.5,
  });

  let noteBlock: FittedTextBlock | null = hasNote
    ? fitTextBlock({
        text: noteText,
        fontFamily: template.fontCompetition,
        fontWeight: '500',
        maxWidth: maxContentWidth - 20,
        maxHeight: 58,
        maxFontSize: 17,
        minFontSize: 11,
        maxLines: 2,
        lineHeightRatio: 1.25,
        letterSpacing: 0.25,
      })
    : null;

  // Ensure combined middle height fits cleanly within midMaxAvailable
  const gapSchoolToComp = 18;
  const gapCompToNote = noteBlock ? 12 : 0;

  const computeTotalMid = () =>
    schoolBlock.totalHeight +
    gapSchoolToComp +
    competitionBlock.totalHeight +
    (noteBlock ? gapCompToNote + noteBlock.totalHeight : 0);

  // If over budget, proportionally tighten heights and re-fit
  if (computeTotalMid() > midMaxAvailable) {
    const ratio = (midMaxAvailable - gapSchoolToComp - gapCompToNote) /
      (schoolBlock.totalHeight + competitionBlock.totalHeight + (noteBlock?.totalHeight ?? 0));

    schoolBlock = fitTextBlock({
      text: schoolText,
      fontFamily: template.fontSchool,
      fontWeight: '700',
      maxWidth: maxContentWidth,
      maxHeight: Math.max(44, schoolBlock.totalHeight * ratio),
      maxFontSize: Math.max(15, Math.floor(schoolBlock.fontSize * ratio)),
      minFontSize: 13,
      maxLines: 3,
      lineHeightRatio: 1.2,
      letterSpacing: 0.5,
    });

    competitionBlock = fitTextBlock({
      text: competitionText,
      fontFamily: template.fontCompetition,
      fontWeight: '700',
      maxWidth: maxContentWidth,
      maxHeight: Math.max(38, competitionBlock.totalHeight * ratio),
      maxFontSize: Math.max(13, Math.floor(competitionBlock.fontSize * ratio)),
      minFontSize: 12,
      maxLines: 3,
      lineHeightRatio: 1.2,
      letterSpacing: 0.35,
    });

    if (hasNote && noteBlock) {
      noteBlock = fitTextBlock({
        text: noteText,
        fontFamily: template.fontCompetition,
        fontWeight: '500',
        maxWidth: maxContentWidth - 20,
        maxHeight: Math.max(28, noteBlock.totalHeight * ratio),
        maxFontSize: Math.max(11, Math.floor(noteBlock.fontSize * ratio)),
        minFontSize: 10,
        maxLines: 2,
        lineHeightRatio: 1.2,
        letterSpacing: 0.2,
      });
    }
  }

  const totalMidHeight = computeTotalMid();
  const midOffset = Math.max(0, (midMaxAvailable - totalMidHeight) / 2);

  const schoolY = midStartY + midOffset;
  const competitionY = schoolY + schoolBlock.totalHeight + gapSchoolToComp;
  const noteY = competitionY + competitionBlock.totalHeight + gapCompToNote;

  // 4. Bottom Year Zone
  const yearDisplay = formatYearDisplay(data.tahun);
  const yearBlock = fitTextBlock({
    text: yearDisplay,
    fontFamily: template.fontMeta,
    fontWeight: '700',
    maxWidth: 420,
    maxHeight: 36,
    maxFontSize: 22,
    minFontSize: 13,
    maxLines: 1,
    lineHeightRatio: 1.15,
    letterSpacing: 2.8,
    preferSingleLine: true,
  });

  const yearY = bottomDividerY + (isInnerPanel ? 32 : 36);

  return {
    hasLogo,
    ornamentY,
    ornamentScale,
    logoCenterY,
    logoRadius,
    topDividerY,
    juaraCenterY,
    juaraBoxY,
    juaraBoxH,
    juaraBlock,
    midDividerY,
    schoolY,
    schoolBlock,
    competitionY,
    competitionBlock,
    noteY,
    noteBlock,
    bottomDividerY,
    yearY,
    yearBlock,
  };
}
