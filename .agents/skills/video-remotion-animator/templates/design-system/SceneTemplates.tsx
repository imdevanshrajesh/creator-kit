import React from "react";
import { AbsoluteFill } from "remotion";
import { DESIGN_TOKENS } from "./tokens";

export const EditorialCanvas: React.FC<{
  dark?: boolean;
  padding?: string;
  children: React.ReactNode;
}> = ({ dark = false, padding = "96px 120px", children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: dark ? DESIGN_TOKENS.colors.ink : DESIGN_TOKENS.colors.bone,
      color: dark ? DESIGN_TOKENS.colors.bone : DESIGN_TOKENS.colors.ink,
      fontFamily: DESIGN_TOKENS.typography.display,
      padding,
      overflow: "hidden",
    }}
  >
    {children}
  </AbsoluteFill>
);

export const TechnicalLabel: React.FC<{
  text: string;
  color?: string;
}> = ({ text, color = DESIGN_TOKENS.colors.stone }) => (
  <div
    style={{
      fontFamily: DESIGN_TOKENS.typography.technical,
      fontSize: 16,
      fontWeight: 500,
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      color,
    }}
  >
    {text}
  </div>
);
