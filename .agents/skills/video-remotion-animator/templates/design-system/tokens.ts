export const DESIGN_TOKENS = {
  colors: {
    ink: "#171916",
    bone: "#EEECE4",
    stone: "#A5A69A",
    limestone: "#D5D0C4",
    terracotta: "#B65E40",
    moss: "#64745D",
    ochre: "#C3A66B",
    slate: "#82969A",
  },
  typography: {
    display: "'Geist', 'Geist Sans', system-ui, sans-serif",
    technical: "'IBM Plex Mono', ui-monospace, monospace",
  },
  canvas: {
    width: 1920,
    height: 1080,
    fps: 30,
  },
  geometry: {
    strokeWidth: 3,
    cornerRadius: 4,
    gridColumns: 12,
  },
  motion: {
    quick: 350,
    standard: 750,
    complex: 1400,
    quickFrames: 11,
    standardFrames: 22,
    complexFrames: 42,
  },
  materials: {
    roughness: 0.78,
    metalness: 0.05,
  },
} as const;
