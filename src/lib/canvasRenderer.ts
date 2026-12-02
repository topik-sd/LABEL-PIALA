import type { LabelData } from '../types/label';
import { getTemplateById, type LabelTemplateConfig } from './templates';
import {
  computeLabelLayout,
  LABEL_VIEWBOX_H,
  LABEL_VIEWBOX_W,
  type FittedTextBlock,
} from './textFit';
import {
  buildCrestBannerPath,
  CROWN_PATH,
  DIAMOND_SPARK_PATH,
  LAUREL_LEAF_PATHS,
  MODERN_TROPHY_PATH,
  STAR_PATH,
  TROPHY_BODY_PATH,
  TROPHY_LEFT_HANDLE_PATH,
  TROPHY_PEDESTAL_PATH,
  TROPHY_RIGHT_HANDLE_PATH,
} from './labelPaths';
import type { TemplateId } from '../types/label';

function createGoldGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  t: LabelTemplateConfig
): CanvasGradient {
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, t.goldGradient.start);
  grad.addColorStop(0.25, t.goldGradient.mid1);
  grad.addColorStop(0.5, t.goldGradient.center);
  grad.addColorStop(0.75, t.goldGradient.mid2);
  grad.addColorStop(1, t.goldGradient.end);
  return grad;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCenteredTextLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  letterSpacing: number
) {
  if (!letterSpacing || letterSpacing <= 0.05) {
    ctx.textAlign = 'center';
    ctx.fillText(text, cx, cy);
    return;
  }

  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * letterSpacing;

  let curX = cx - totalWidth / 2;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], curX, cy);
    curX += widths[i] + letterSpacing;
  }
}

function drawFittedTextBlock(
  ctx: CanvasRenderingContext2D,
  block: FittedTextBlock,
  cx: number,
  topY: number,
  fillStyle: string | CanvasGradient
) {
  if (block.lines.length === 0) return;
  ctx.save();
  ctx.fillStyle = fillStyle;
  ctx.font = `${block.fontWeight} ${block.fontSize}px ${block.fontFamily}`;
  ctx.textBaseline = 'middle';

  for (let i = 0; i < block.lines.length; i++) {
    const lineCenterY = topY + i * block.lineHeight + block.lineHeight / 2;
    drawCenteredTextLine(ctx, block.lines[i], cx, lineCenterY, block.letterSpacing);
  }
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  fill: string | CanvasGradient
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.fill(new Path2D(STAR_PATH));
  ctx.restore();
}

function drawDiamondSpark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  fill: string | CanvasGradient
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.fill(new Path2D(DIAMOND_SPARK_PATH));
  ctx.restore();
}

function drawOrnamentalDivider(
  ctx: CanvasRenderingContext2D,
  y: number,
  halfSpan: number,
  color: string | CanvasGradient,
  starColor: string | CanvasGradient
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(325 - halfSpan, y);
  ctx.lineTo(325 - 24, y);
  ctx.moveTo(325 + 24, y);
  ctx.lineTo(325 + halfSpan, y);
  ctx.stroke();

  drawStar(ctx, 325, y, 0.72, starColor);
  drawDiamondSpark(ctx, 325 - 15, y, 0.48, starColor);
  drawDiamondSpark(ctx, 325 + 15, y, 0.48, starColor);
  ctx.restore();
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  template: LabelTemplateConfig,
  goldGrad: CanvasGradient
) {
  const W = LABEL_VIEWBOX_W;
  const H = LABEL_VIEWBOX_H;

  ctx.save();

  if (template.frameStyle === 'double-filigree' || template.frameStyle === 'royal-triple') {
    // Outer frame
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 4.5;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    // Inner hairline
    ctx.strokeStyle = template.borderSecondaryColor;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    if (template.frameStyle === 'royal-triple') {
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(36, 36, W - 72, H - 72);
    }

    // 4 Corner flourishes & corner stars
    const corners: Array<[number, number, number, number]> = [
      [26, 26, 1, 1],
      [W - 26, 26, -1, 1],
      [26, H - 26, 1, -1],
      [W - 26, H - 26, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sx, sy);
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.lineTo(0, 0);
      ctx.lineTo(34, 0);
      ctx.moveTo(0, 20);
      ctx.quadraticCurveTo(18, 18, 20, 0);
      ctx.stroke();
      ctx.restore();

      drawStar(ctx, cx + sx * 17, cy + sy * 17, 0.55, goldGrad);
    }
  } else if (template.frameStyle === 'classic-emerald') {
    // Outer deep green border
    ctx.strokeStyle = template.borderPrimaryColor;
    ctx.lineWidth = 7;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    // Gold trim line
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(27, 27, W - 54, H - 54);

    // Inner cream panel
    ctx.fillStyle = template.innerPanelBg;
    ctx.fillRect(38, 38, W - 76, H - 76);
    ctx.strokeStyle = template.innerPanelBorder;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(38, 38, W - 76, H - 76);

    // Corner gold diamonds
    const pts = [
      [38, 38],
      [W - 38, 38],
      [38, H - 38],
      [W - 38, H - 38],
    ];
    for (const [px, py] of pts) {
      drawDiamondSpark(ctx, px, py, 0.85, goldGrad);
    }
  } else if (template.frameStyle === 'modern-geometric') {
    // Crisp top emerald header block
    ctx.fillStyle = template.topBandBg;
    ctx.fillRect(0, 0, W, 148);
    // Gold bar underneath top band
    ctx.fillStyle = goldGrad;
    ctx.fillRect(0, 148, W, 6);

    // Geometric mitered border
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    // Bottom emerald footer accent line
    ctx.fillStyle = template.topBandBg;
    ctx.fillRect(20, H - 28, W - 40, 8);
  } else if (template.frameStyle === 'champion-crest') {
    // Deep green border + double gold frame + ivory inner card
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    ctx.strokeStyle = template.borderSecondaryColor;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(27, 27, W - 54, H - 54);

    // Chamfered inner ivory panel
    const panelPath = new Path2D(buildCrestBannerPath(38, 38, W - 76, H - 76));
    ctx.fillStyle = template.innerPanelBg;
    ctx.fill(panelPath);
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 2.6;
    ctx.stroke(panelPath);

    // Corner stars on outer green margin
    drawStar(ctx, 32, 32, 0.65, goldGrad);
    drawStar(ctx, W - 32, 32, 0.65, goldGrad);
    drawStar(ctx, 32, H - 32, 0.65, goldGrad);
    drawStar(ctx, W - 32, H - 32, 0.65, goldGrad);
  }

  ctx.restore();
}

function drawTopOrnament(
  ctx: CanvasRenderingContext2D,
  template: LabelTemplateConfig,
  centerY: number,
  scale: number,
  goldGrad: CanvasGradient
) {
  ctx.save();
  ctx.translate(325, centerY + 36 * scale);
  ctx.scale(scale, scale);

  if (template.ornamentVariant === 'trophy') {
    // Side stars
    drawStar(ctx, -64, -10, 0.72, goldGrad);
    drawStar(ctx, 64, -10, 0.72, goldGrad);
    drawStar(ctx, 0, -54, 0.85, goldGrad);

    ctx.fillStyle = goldGrad;
    ctx.fill(new Path2D(TROPHY_LEFT_HANDLE_PATH));
    ctx.fill(new Path2D(TROPHY_RIGHT_HANDLE_PATH));
    ctx.fill(new Path2D(TROPHY_BODY_PATH));
    ctx.fill(new Path2D(TROPHY_PEDESTAL_PATH));
  } else if (template.ornamentVariant === 'crown-trophy') {
    // Crown above trophy
    ctx.save();
    ctx.translate(0, -45);
    ctx.scale(0.65, 0.65);
    ctx.fillStyle = goldGrad;
    ctx.fill(new Path2D(CROWN_PATH));
    ctx.restore();

    ctx.save();
    ctx.translate(0, 10);
    ctx.scale(0.84, 0.84);
    ctx.fillStyle = goldGrad;
    ctx.fill(new Path2D(TROPHY_LEFT_HANDLE_PATH));
    ctx.fill(new Path2D(TROPHY_RIGHT_HANDLE_PATH));
    ctx.fill(new Path2D(TROPHY_BODY_PATH));
    ctx.fill(new Path2D(TROPHY_PEDESTAL_PATH));
    ctx.restore();

    drawStar(ctx, -66, 0, 0.72, goldGrad);
    drawStar(ctx, 66, 0, 0.72, goldGrad);
  } else if (template.ornamentVariant === 'laurel-trophy') {
    // Laurel wreath flanking trophy
    ctx.fillStyle = goldGrad;
    for (const leaf of LAUREL_LEAF_PATHS) {
      ctx.save();
      ctx.translate(-22, 16);
      ctx.fill(new Path2D(leaf));
      ctx.restore();

      ctx.save();
      ctx.translate(22, 16);
      ctx.scale(-1, 1);
      ctx.fill(new Path2D(leaf));
      ctx.restore();
    }

    ctx.save();
    ctx.scale(0.82, 0.82);
    ctx.fillStyle = goldGrad;
    ctx.fill(new Path2D(TROPHY_LEFT_HANDLE_PATH));
    ctx.fill(new Path2D(TROPHY_RIGHT_HANDLE_PATH));
    ctx.fill(new Path2D(TROPHY_BODY_PATH));
    ctx.fill(new Path2D(TROPHY_PEDESTAL_PATH));
    ctx.restore();
    drawStar(ctx, 0, -48, 0.78, goldGrad);
  } else if (template.ornamentVariant === 'modern-trophy') {
    // Medallion ring + clean modern trophy
    ctx.beginPath();
    ctx.arc(0, 2, 46, 0, Math.PI * 2);
    ctx.fillStyle = '#093420';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = goldGrad;
    ctx.stroke();

    ctx.save();
    ctx.scale(0.82, 0.82);
    ctx.fillStyle = goldGrad;
    ctx.fill(new Path2D(TROPHY_LEFT_HANDLE_PATH));
    ctx.fill(new Path2D(TROPHY_RIGHT_HANDLE_PATH));
    ctx.fill(new Path2D(MODERN_TROPHY_PATH));
    ctx.fill(new Path2D(TROPHY_PEDESTAL_PATH));
    ctx.restore();
  } else if (template.ornamentVariant === 'royal-crown-stars') {
    // Royal crown + 3 stars on each side + trophy
    ctx.save();
    ctx.translate(0, -44);
    ctx.scale(0.75, 0.75);
    ctx.fillStyle = goldGrad;
    ctx.fill(new Path2D(CROWN_PATH));
    ctx.restore();

    ctx.save();
    ctx.translate(0, 12);
    ctx.scale(0.82, 0.82);
    ctx.fillStyle = goldGrad;
    ctx.fill(new Path2D(TROPHY_LEFT_HANDLE_PATH));
    ctx.fill(new Path2D(TROPHY_RIGHT_HANDLE_PATH));
    ctx.fill(new Path2D(TROPHY_BODY_PATH));
    ctx.fill(new Path2D(TROPHY_PEDESTAL_PATH));
    ctx.restore();

    drawStar(ctx, -64, -10, 0.75, goldGrad);
    drawStar(ctx, -84, 6, 0.52, goldGrad);
    drawStar(ctx, 64, -10, 0.75, goldGrad);
    drawStar(ctx, 84, 6, 0.52, goldGrad);
  }

  ctx.restore();
}

export async function renderLabelToCanvas(
  canvas: HTMLCanvasElement,
  data: LabelData,
  templateId: TemplateId,
  widthPx: number,
  heightPx: number
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  canvas.width = widthPx;
  canvas.height = heightPx;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const template = getTemplateById(templateId);
  const layout = computeLabelLayout(data, template);

  ctx.save();
  ctx.scale(widthPx / LABEL_VIEWBOX_W, heightPx / LABEL_VIEWBOX_H);

  // 1. Background fill & radial center glow
  ctx.fillStyle = template.bgBase;
  ctx.fillRect(0, 0, LABEL_VIEWBOX_W, LABEL_VIEWBOX_H);

  if (template.bgCenterGlow !== template.bgBase) {
    const rad = ctx.createRadialGradient(325, 340, 20, 325, 340, 440);
    rad.addColorStop(0, template.bgCenterGlow);
    rad.addColorStop(1, template.bgBase);
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, LABEL_VIEWBOX_W, LABEL_VIEWBOX_H);
  }

  // 2. Subtle geometric background pattern
  if (template.hasPattern === 'diamond-lattice') {
    ctx.save();
    ctx.strokeStyle = template.patternColor;
    ctx.globalAlpha = template.patternOpacity;
    ctx.lineWidth = 1;
    const step = 44;
    for (let x = -LABEL_VIEWBOX_H; x < LABEL_VIEWBOX_W + LABEL_VIEWBOX_H; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + LABEL_VIEWBOX_H, LABEL_VIEWBOX_H);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, LABEL_VIEWBOX_H);
      ctx.lineTo(x + LABEL_VIEWBOX_H, 0);
      ctx.stroke();
    }
    ctx.restore();
  } else if (template.hasPattern === 'radial-sunburst') {
    ctx.save();
    ctx.strokeStyle = template.patternColor;
    ctx.globalAlpha = template.patternOpacity;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 24; i++) {
      const angle = (i * Math.PI) / 12;
      ctx.beginPath();
      ctx.moveTo(325, 130);
      ctx.lineTo(325 + Math.cos(angle) * 700, 130 + Math.sin(angle) * 700);
      ctx.stroke();
    }
    ctx.restore();
  }

  const goldGrad = createGoldGradient(ctx, 80, 40, 570, 710, template);

  // 3. Frame & Inner Panel
  drawFrame(ctx, template, goldGrad);

  // 4. Top Trophy / Crown Ornament
  drawTopOrnament(ctx, template, layout.ornamentY, layout.ornamentScale, goldGrad);

  // 5. Optional School Logo
  if (layout.hasLogo && data.logoDataUrl) {
    const img = await loadImage(data.logoDataUrl);
    if (img) {
      const r = layout.logoRadius;
      const cx = 325;
      const cy = layout.logoCenterY;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = goldGrad;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
      ctx.clip();

      const scale = Math.min(((r - 3) * 2) / img.width, ((r - 3) * 2) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.restore();
    }
  }

  // 6. Top Divider
  drawOrnamentalDivider(ctx, layout.topDividerY, 200, template.dividerColor, goldGrad);

  // 7. JUARA Focal Block
  if (template.juaraBoxBg) {
    const bx = 76;
    const bw = LABEL_VIEWBOX_W - 152;
    const bannerPath = new Path2D(buildCrestBannerPath(bx, layout.juaraBoxY, bw, layout.juaraBoxH));
    ctx.save();
    ctx.fillStyle = template.juaraBoxBg;
    ctx.fill(bannerPath);
    if (template.juaraBoxBorder) {
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 2.2;
      ctx.stroke(bannerPath);
    }
    ctx.restore();
  }

  const juaraTopY = layout.juaraCenterY - layout.juaraBlock.totalHeight / 2;
  const juaraFill = template.juaraUseGoldGradient
    ? createGoldGradient(ctx, 140, juaraTopY, 510, juaraTopY + layout.juaraBlock.totalHeight, template)
    : template.juaraTextColor;
  drawFittedTextBlock(ctx, layout.juaraBlock, 325, juaraTopY, juaraFill);

  // 8. Mid Divider
  drawOrnamentalDivider(ctx, layout.midDividerY, 210, template.dividerColor, goldGrad);

  // 9. Middle Content: School, Competition, Note
  drawFittedTextBlock(ctx, layout.schoolBlock, 325, layout.schoolY, template.schoolTextColor);
  drawFittedTextBlock(
    ctx,
    layout.competitionBlock,
    325,
    layout.competitionY,
    template.competitionTextColor
  );
  if (layout.noteBlock) {
    drawFittedTextBlock(ctx, layout.noteBlock, 325, layout.noteY, template.noteTextColor);
  }

  // 10. Bottom Year Ornament & Text
  drawOrnamentalDivider(ctx, layout.bottomDividerY, 175, template.dividerColor, goldGrad);
  const yearTopY = layout.yearY - layout.yearBlock.totalHeight / 2;
  drawFittedTextBlock(ctx, layout.yearBlock, 325, yearTopY, template.yearTextColor);

  ctx.restore();
}
