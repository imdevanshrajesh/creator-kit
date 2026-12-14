import React, { useEffect, useState } from "react";
import { continueRender, delayRender, Easing, interpolate, useCurrentFrame } from "remotion";

export const EDITORIAL_EASE = Easing.bezier(0.22, 1, 0.36, 1);

export const FontLoader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender("Loading Geist & IBM Plex Mono", { timeoutInMilliseconds: 8000 }));

  useEffect(() => {
    const id = "mineral-ink-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap";
      document.head.appendChild(link);
    }
    const timer = window.setTimeout(() => continueRender(handle), 3000);
    document.fonts.ready.then(() => {
      window.clearTimeout(timer);
      continueRender(handle);
    }).catch(() => {
      window.clearTimeout(timer);
      continueRender(handle);
    });
    return () => window.clearTimeout(timer);
  }, [handle]);

  return <>{children}</>;
};

export const EditorialReveal: React.FC<{
  startFrame: number;
  durationFrames?: number;
  offsetY?: number;
  children: React.ReactNode;
}> = ({ startFrame, durationFrames = 14, offsetY = 18, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ overflow: "hidden" }}>
      <div style={{ opacity: p, transform: `translateY(${(1 - p) * offsetY}px)` }}>
        {children}
      </div>
    </div>
  );
};
