import React, { useId } from 'react';
import type { LabelData, TemplateId } from '../types/label';
import { getTemplateById } from '../lib/templates';
import {
  computeLabelLayout,
  LABEL_VIEWBOX_H,
  LABEL_VIEWBOX_W,
  type FittedTextBlock,
} from '../lib/textFit';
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
} from '../lib/labelPaths';

interface LabelSvgProps {
  data: LabelData;
  templateId: TemplateId;
  className?: string;
}

function SvgTextBlock({
  block,
  cx,
  topY,
  fill,
}: {
  block: FittedTextBlock;
  cx: number;
  topY: number;
  fill: string;
}) {
  if (block.lines.length === 0) return null;
  return (
    <g>
      {block.lines.map((line, idx) => {
        const y = topY + idx * block.lineHeight + block.lineHeight / 2;
        return (
          <text
            key={idx}
            x={cx}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fill={fill}
            fontFamily={block.fontFamily}
            fontWeight={block.fontWeight}
            fontSize={block.fontSize}
            letterSpacing={block.letterSpacing}
          >
            {line}
          </text>
        );
      })}
    </g>
  );
}

function StarIcon({ x, y, scale, fill }: { x: number; y: number; scale: number; fill: string }) {
  return <path d={STAR_PATH} fill={fill} transform={`translate(${x}, ${y}) scale(${scale})`} />;
}

function DiamondSpark({
  x,
  y,
  scale,
  fill,
}: {
  x: number;
  y: number;
  scale: number;
  fill: string;
}) {
  return (
    <path d={DIAMOND_SPARK_PATH} fill={fill} transform={`translate(${x}, ${y}) scale(${scale})`} />
  );
}

function OrnamentalDivider({
  y,
  halfSpan,
  lineColor,
  starFill,
}: {
  y: number;
  halfSpan: number;
  lineColor: string;
  starFill: string;
}) {
  return (
    <g>
      <line
        x1={325 - halfSpan}
        y1={y}
        x2={325 - 24}
        y2={y}
        stroke={lineColor}
        strokeWidth={1.6}
      />
      <line
        x1={325 + 24}
        y1={y}
        x2={325 + halfSpan}
        y2={y}
        stroke={lineColor}
        strokeWidth={1.6}
      />
      <StarIcon x={325} y={y} scale={0.72} fill={starFill} />
      <DiamondSpark x={325 - 15} y={y} scale={0.48} fill={starFill} />
      <DiamondSpark x={325 + 15} y={y} scale={0.48} fill={starFill} />
    </g>
  );
}

export const LabelSvg: React.FC<LabelSvgProps> = ({ data, templateId, className }) => {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `gold-grad-${uid}`;
  const bgGlowId = `bg-glow-${uid}`;
  const logoClipId = `logo-clip-${uid}`;
  const patternId = `lattice-${uid}`;

  const template = getTemplateById(templateId);
  const layout = computeLabelLayout(data, template);
  const goldUrl = `url(#${goldGradId})`;

  const W = LABEL_VIEWBOX_W;
  const H = LABEL_VIEWBOX_H;

  const juaraTopY = layout.juaraCenterY - layout.juaraBlock.totalHeight / 2;
  const yearTopY = layout.yearY - layout.yearBlock.totalHeight / 2;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Desain label ${data.tingkatJuara} ${data.namaSekolah}`}
    >
      <defs>
        <linearGradient id={goldGradId} x1="12%" y1="5%" x2="88%" y2="95%">
          <stop offset="0%" stopColor={template.goldGradient.start} />
          <stop offset="25%" stopColor={template.goldGradient.mid1} />
          <stop offset="50%" stopColor={template.goldGradient.center} />
          <stop offset="75%" stopColor={template.goldGradient.mid2} />
          <stop offset="100%" stopColor={template.goldGradient.end} />
        </linearGradient>

        <radialGradient id={bgGlowId} cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor={template.bgCenterGlow} />
          <stop offset="100%" stopColor={template.bgBase} />
        </radialGradient>

        {template.hasPattern === 'diamond-lattice' && (
          <pattern id={patternId} width="44" height="44" patternUnits="userSpaceOnUse">
            <path
              d="M 0 0 L 44 44 M 44 0 L 0 44"
              stroke={template.patternColor}
              strokeWidth="1"
              strokeOpacity={template.patternOpacity}
            />
          </pattern>
        )}

        {layout.hasLogo && (
          <clipPath id={logoClipId}>
            <circle cx={325} cy={layout.logoCenterY} r={layout.logoRadius - 1} />
          </clipPath>
        )}
      </defs>

      {/* Background */}
      <rect
        x={0}
        y={0}
        width={W}
        height={H}
        fill={template.bgCenterGlow !== template.bgBase ? `url(#${bgGlowId})` : template.bgBase}
      />

      {/* Pattern overlay */}
      {template.hasPattern === 'diamond-lattice' && (
        <rect x={0} y={0} width={W} height={H} fill={`url(#${patternId})`} />
      )}

      {template.hasPattern === 'radial-sunburst' && (
        <g stroke={template.patternColor} strokeOpacity={template.patternOpacity} strokeWidth={1.2}>
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = (i * Math.PI) / 12;
            return (
              <line
                key={i}
                x1={325}
                y1={130}
                x2={325 + Math.cos(angle) * 700}
                y2={130 + Math.sin(angle) * 700}
              />
            );
          })}
        </g>
      )}

      {/* Frame Styles */}
      {(template.frameStyle === 'double-filigree' || template.frameStyle === 'royal-triple') && (
        <g fill="none">
          <rect x={20} y={20} width={W - 40} height={H - 40} stroke={goldUrl} strokeWidth={4.5} />
          <rect
            x={30}
            y={30}
            width={W - 60}
            height={H - 60}
            stroke={template.borderSecondaryColor}
            strokeWidth={1.4}
          />
          {template.frameStyle === 'royal-triple' && (
            <rect x={36} y={36} width={W - 72} height={H - 72} stroke={goldUrl} strokeWidth={1.2} />
          )}
          {[
            [26, 26, 1, 1],
            [W - 26, 26, -1, 1],
            [26, H - 26, 1, -1],
            [W - 26, H - 26, -1, -1],
          ].map(([cx, cy, sx, sy], idx) => (
            <g key={idx}>
              <g transform={`translate(${cx}, ${cy}) scale(${sx}, ${sy})`}>
                <path
                  d="M 0 34 L 0 0 L 34 0 M 0 20 Q 18 18 20 0"
                  stroke={goldUrl}
                  strokeWidth={2.2}
                />
              </g>
              <StarIcon x={cx + sx * 17} y={cy + sy * 17} scale={0.55} fill={goldUrl} />
            </g>
          ))}
        </g>
      )}

      {template.frameStyle === 'classic-emerald' && (
        <g>
          <rect
            x={18}
            y={18}
            width={W - 36}
            height={H - 36}
            fill="none"
            stroke={template.borderPrimaryColor}
            strokeWidth={7}
          />
          <rect
            x={27}
            y={27}
            width={W - 54}
            height={H - 54}
            fill="none"
            stroke={goldUrl}
            strokeWidth={2.4}
          />
          <rect
            x={38}
            y={38}
            width={W - 76}
            height={H - 76}
            fill={template.innerPanelBg}
            stroke={template.innerPanelBorder}
            strokeWidth={1.5}
          />
          <DiamondSpark x={38} y={38} scale={0.85} fill={goldUrl} />
          <DiamondSpark x={W - 38} y={38} scale={0.85} fill={goldUrl} />
          <DiamondSpark x={38} y={H - 38} scale={0.85} fill={goldUrl} />
          <DiamondSpark x={W - 38} y={H - 38} scale={0.85} fill={goldUrl} />
        </g>
      )}

      {template.frameStyle === 'modern-geometric' && (
        <g>
          <rect x={0} y={0} width={W} height={148} fill={template.topBandBg} />
          <rect x={0} y={148} width={W} height={6} fill={goldUrl} />
          <rect
            x={20}
            y={20}
            width={W - 40}
            height={H - 40}
            fill="none"
            stroke={goldUrl}
            strokeWidth={2.4}
          />
          <rect x={20} y={H - 28} width={W - 40} height={8} fill={template.topBandBg} />
        </g>
      )}

      {template.frameStyle === 'champion-crest' && (
        <g>
          <rect
            x={18}
            y={18}
            width={W - 36}
            height={H - 36}
            fill="none"
            stroke={goldUrl}
            strokeWidth={4}
          />
          <rect
            x={27}
            y={27}
            width={W - 54}
            height={H - 54}
            fill="none"
            stroke={template.borderSecondaryColor}
            strokeWidth={1.2}
          />
          <path
            d={buildCrestBannerPath(38, 38, W - 76, H - 76)}
            fill={template.innerPanelBg}
            stroke={goldUrl}
            strokeWidth={2.6}
          />
          <StarIcon x={32} y={32} scale={0.65} fill={goldUrl} />
          <StarIcon x={W - 32} y={32} scale={0.65} fill={goldUrl} />
          <StarIcon x={32} y={H - 32} scale={0.65} fill={goldUrl} />
          <StarIcon x={W - 32} y={H - 32} scale={0.65} fill={goldUrl} />
        </g>
      )}

      {/* Top Trophy / Crown Ornament */}
      <g
        transform={`translate(325, ${layout.ornamentY + 36 * layout.ornamentScale}) scale(${layout.ornamentScale})`}
      >
        {template.ornamentVariant === 'trophy' && (
          <g fill={goldUrl}>
            <StarIcon x={-64} y={-10} scale={0.72} fill={goldUrl} />
            <StarIcon x={64} y={-10} scale={0.72} fill={goldUrl} />
            <StarIcon x={0} y={-54} scale={0.85} fill={goldUrl} />
            <path d={TROPHY_LEFT_HANDLE_PATH} />
            <path d={TROPHY_RIGHT_HANDLE_PATH} />
            <path d={TROPHY_BODY_PATH} />
            <path d={TROPHY_PEDESTAL_PATH} />
          </g>
        )}

        {template.ornamentVariant === 'crown-trophy' && (
          <g fill={goldUrl}>
            <g transform="translate(0, -45) scale(0.65)">
              <path d={CROWN_PATH} />
            </g>
            <g transform="translate(0, 10) scale(0.84)">
              <path d={TROPHY_LEFT_HANDLE_PATH} />
              <path d={TROPHY_RIGHT_HANDLE_PATH} />
              <path d={TROPHY_BODY_PATH} />
              <path d={TROPHY_PEDESTAL_PATH} />
            </g>
            <StarIcon x={-66} y={0} scale={0.72} fill={goldUrl} />
            <StarIcon x={66} y={0} scale={0.72} fill={goldUrl} />
          </g>
        )}

        {template.ornamentVariant === 'laurel-trophy' && (
          <g fill={goldUrl}>
            <g transform="translate(-22, 16)">
              {LAUREL_LEAF_PATHS.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
            <g transform="translate(22, 16) scale(-1, 1)">
              {LAUREL_LEAF_PATHS.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
            <g transform="scale(0.82)">
              <path d={TROPHY_LEFT_HANDLE_PATH} />
              <path d={TROPHY_RIGHT_HANDLE_PATH} />
              <path d={TROPHY_BODY_PATH} />
              <path d={TROPHY_PEDESTAL_PATH} />
            </g>
            <StarIcon x={0} y={-48} scale={0.78} fill={goldUrl} />
          </g>
        )}

        {template.ornamentVariant === 'modern-trophy' && (
          <g>
            <circle cx={0} cy={2} r={46} fill="#093420" stroke={goldUrl} strokeWidth={2.4} />
            <g transform="scale(0.82)" fill={goldUrl}>
              <path d={TROPHY_LEFT_HANDLE_PATH} />
              <path d={TROPHY_RIGHT_HANDLE_PATH} />
              <path d={MODERN_TROPHY_PATH} />
              <path d={TROPHY_PEDESTAL_PATH} />
            </g>
          </g>
        )}

        {template.ornamentVariant === 'royal-crown-stars' && (
          <g fill={goldUrl}>
            <g transform="translate(0, -44) scale(0.75)">
              <path d={CROWN_PATH} />
            </g>
            <g transform="translate(0, 12) scale(0.82)">
              <path d={TROPHY_LEFT_HANDLE_PATH} />
              <path d={TROPHY_RIGHT_HANDLE_PATH} />
              <path d={TROPHY_BODY_PATH} />
              <path d={TROPHY_PEDESTAL_PATH} />
            </g>
            <StarIcon x={-64} y={-10} scale={0.75} fill={goldUrl} />
            <StarIcon x={-84} y={6} scale={0.52} fill={goldUrl} />
            <StarIcon x={64} y={-10} scale={0.75} fill={goldUrl} />
            <StarIcon x={84} y={6} scale={0.52} fill={goldUrl} />
          </g>
        )}
      </g>

      {/* Optional School Logo */}
      {layout.hasLogo && data.logoDataUrl && (
        <g>
          <circle
            cx={325}
            cy={layout.logoCenterY}
            r={layout.logoRadius + 3}
            fill="#FFFFFF"
            stroke={goldUrl}
            strokeWidth={2.4}
          />
          <image
            href={data.logoDataUrl}
            x={325 - (layout.logoRadius - 3)}
            y={layout.logoCenterY - (layout.logoRadius - 3)}
            width={(layout.logoRadius - 3) * 2}
            height={(layout.logoRadius - 3) * 2}
            preserveAspectRatio="xMidYMid meet"
            clipPath={`url(#${logoClipId})`}
          />
        </g>
      )}

      {/* Top Divider */}
      <OrnamentalDivider
        y={layout.topDividerY}
        halfSpan={200}
        lineColor={template.dividerColor}
        starFill={goldUrl}
      />

      {/* JUARA Focal Block */}
      {template.juaraBoxBg && (
        <path
          d={buildCrestBannerPath(76, layout.juaraBoxY, W - 152, layout.juaraBoxH)}
          fill={template.juaraBoxBg}
          stroke={template.juaraBoxBorder ? goldUrl : 'none'}
          strokeWidth={2.2}
        />
      )}
      <SvgTextBlock
        block={layout.juaraBlock}
        cx={325}
        topY={juaraTopY}
        fill={template.juaraUseGoldGradient ? goldUrl : template.juaraTextColor}
      />

      {/* Mid Divider */}
      <OrnamentalDivider
        y={layout.midDividerY}
        halfSpan={210}
        lineColor={template.dividerColor}
        starFill={goldUrl}
      />

      {/* Middle Zone: School, Competition, Note */}
      <SvgTextBlock
        block={layout.schoolBlock}
        cx={325}
        topY={layout.schoolY}
        fill={template.schoolTextColor}
      />
      <SvgTextBlock
        block={layout.competitionBlock}
        cx={325}
        topY={layout.competitionY}
        fill={template.competitionTextColor}
      />
      {layout.noteBlock && (
        <SvgTextBlock
          block={layout.noteBlock}
          cx={325}
          topY={layout.noteY}
          fill={template.noteTextColor}
        />
      )}

      {/* Bottom Divider & Year */}
      <OrnamentalDivider
        y={layout.bottomDividerY}
        halfSpan={175}
        lineColor={template.dividerColor}
        starFill={goldUrl}
      />
      <SvgTextBlock
        block={layout.yearBlock}
        cx={325}
        topY={yearTopY}
        fill={template.yearTextColor}
      />
    </svg>
  );
};
