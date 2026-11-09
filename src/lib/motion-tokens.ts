export const motionTokens = {
  stagger: 0.08,
  duration: { fast: 0.18, normal: 0.32, slow: 0.58 },
  rotationIntervalMs: 3600,
  distance: { small: 10, medium: 18 },
  easing: {
    enter: [0.22, 1, 0.36, 1] as [number, number, number, number],
    smooth: [0.16, 1, 0.3, 1] as [number, number, number, number],
  },
} as const;
