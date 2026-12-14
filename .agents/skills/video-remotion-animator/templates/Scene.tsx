import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";

export const MainScene: React.FC = () => {
  const frame = useCurrentFrame();
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  const progress = interpolate(frame, [0, 14], [0, 1], {
    easing: ease,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EEECE4",
        color: "#171916",
        fontFamily: "'Geist', 'Geist Sans', system-ui, sans-serif",
        padding: "110px 130px",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          fontSize: 16,
          letterSpacing: "0.14em",
          color: "#A5A69A",
          marginBottom: 18,
          opacity: progress,
        }}
      >
        SCENE_01 // ARCHITECTURAL EDITORIAL
      </div>
      <div
        style={{
          fontSize: 88,
          fontWeight: 600,
          letterSpacing: "-0.03em",
          lineHeight: 1.02,
          opacity: progress,
          transform: `translateY(${(1 - progress) * 18}px)`,
        }}
      >
        Ideas, constructed.
      </div>
    </AbsoluteFill>
  );
};
