import { useId } from 'react';

type MaskedCtaFillProps = {
  label: string;
  width: number;
  height: number;
  radius: number;
  fontSize: number;
  textWidth: number;
  arrowSize: number;
  gap: number;
  arrowStrokeWidth?: number;
  arrowOffsetX?: number;
};

export function MaskedCtaFill({
  label,
  width,
  height,
  radius,
  fontSize,
  textWidth,
  arrowSize,
  gap,
  arrowStrokeWidth = 2,
  arrowOffsetX = 0,
}: MaskedCtaFillProps) {
  const rawId = useId().replace(/:/g, '');
  const gradientId = `masked-cta-gradient-${rawId}`;
  const maskId = `masked-cta-mask-${rawId}`;
  const groupWidth = textWidth + gap + arrowSize;
  const textX = (width - groupWidth) / 2;
  const arrowX = textX + textWidth + gap + arrowOffsetX;
  const arrowY = (height - arrowSize) / 2;
  const arrowCenterY = arrowY + arrowSize / 2;
  const arrowStartX = arrowX + arrowSize * 0.16;
  const arrowEndX = arrowX + arrowSize * 0.84;
  const arrowHeadX = arrowX + arrowSize * 0.52;
  const arrowHeadOffset = arrowSize * 0.32;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none block [&_.masked-cta-arrow]:transition-transform [&_.masked-cta-arrow]:duration-200 [&_.masked-cta-arrow]:ease-out group-hover/cta:[&_.masked-cta-arrow]:translate-x-[var(--cta-arrow-hover-offset,1px)]"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2={width} y1="0" y2={height} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgb(139 92 246)" />
          <stop offset="100%" stopColor="rgb(217 70 239)" />
        </linearGradient>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <rect width={width} height={height} fill="white" />
          <text
            x={textX}
            y="50%"
            dominantBaseline="central"
            fill="black"
            fontFamily="inherit"
            fontSize={fontSize}
            fontWeight="600"
          >
            {label}
          </text>
          <g className="masked-cta-arrow">
            <path
              d={`M${arrowStartX} ${arrowCenterY}H${arrowEndX}M${arrowHeadX} ${arrowCenterY - arrowHeadOffset}L${arrowEndX} ${arrowCenterY}L${arrowHeadX} ${arrowCenterY + arrowHeadOffset}`}
              fill="none"
              stroke="black"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={arrowStrokeWidth}
            />
          </g>
        </mask>
      </defs>
      <rect width={width} height={height} rx={radius} fill={`url(#${gradientId})`} mask={`url(#${maskId})`} />
    </svg>
  );
}
