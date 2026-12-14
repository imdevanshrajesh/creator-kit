import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { DESIGN_TOKENS } from "./tokens";

const CUBIC_OUT = Easing.bezier(0.22, 1, 0.36, 1);

export const CircularArc: React.FC<{
  cx: number;
  cy: number;
  r: number;
  startDeg?: number;
  endDeg?: number;
  stroke?: string;
  strokeWidth?: number;
  startFrame?: number;
  durationFrames?: number;
}> = ({
  cx,
  cy,
  r,
  startDeg = 180,
  endDeg = 270,
  stroke = DESIGN_TOKENS.colors.ink,
  strokeWidth = DESIGN_TOKENS.geometry.strokeWidth,
  startFrame = 0,
  durationFrames = 22,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    easing: CUBIC_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rad = (deg: number) => (deg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startDeg));
  const y1 = cy + r * Math.sin(rad(startDeg));
  const x2 = cx + r * Math.cos(rad(endDeg));
  const y2 = cy + r * Math.sin(rad(endDeg));
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg >= startDeg ? 1 : 0;
  const arcLen = Math.abs(((endDeg - startDeg) * Math.PI * r) / 180);

  return (
    <path
      d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} ${sweep} ${x2} ${y2}`}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={arcLen}
      strokeDashoffset={arcLen * (1 - progress)}
    />
  );
};

export const ParallelBands: React.FC<{
  count?: number;
  width?: number;
  bandHeight?: number;
  gap?: number;
  color?: string;
  startFrame?: number;
}> = ({
  count = 3,
  width = 220,
  bandHeight = 14,
  gap = 10,
  color = DESIGN_TOKENS.colors.ink,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap }}>
      {Array.from({ length: count }, (_, i) => {
        const p = interpolate(frame, [startFrame + i * 5, startFrame + i * 5 + 14], [0, 1], {
          easing: CUBIC_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              width: width * (1 - i * 0.14),
              height: bandHeight,
              backgroundColor: color,
              borderRadius: DESIGN_TOKENS.geometry.cornerRadius,
              transform: `scaleX(${p})`,
              transformOrigin: "left center",
              opacity: p,
            }}
          />
        );
      })}
    </div>
  );
};

export const ArchitecturalPlane: React.FC<{
  dark?: boolean;
  surfaceColor?: string;
  borderColor?: string;
  padding?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ dark = false, surfaceColor, borderColor, padding = "32px 36px", style, children }) => (
  <div
    style={{
      backgroundColor:
        surfaceColor || (dark ? DESIGN_TOKENS.colors.ink : DESIGN_TOKENS.colors.limestone),
      border: `1.5px solid ${
        borderColor || (dark ? "rgba(238, 236, 228, 0.22)" : "rgba(23, 25, 22, 0.16)")
      }`,
      borderRadius: DESIGN_TOKENS.geometry.cornerRadius,
      padding,
      ...style,
    }}
  >
    {children}
  </div>
);
