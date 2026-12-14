export const motionSettings = {
  ease: [0.22, 1, 0.36, 1],

  portrait: {
    revealDuration: 1.1,
    restoreDuration: 0.8,
  },

  projects: {
    viewport: { once: true, amount: 0.25 },
    imageStartY: -100,
    textStartY: 80,
    mobileOffset: 32,
    imageStartScale: 1.03,
    imageDuration: 0.85,
    textDuration: 0.7,

    delays: {
      category: 0.1,
      title: 0.15,
      description: 0.22,
      technologies: 0.3,
      links: 0.38,
    },
  },

  skills: {
    continuous: true,
    pixelsPerSecond: 36,
    entryDistance: 100,
    entryDuration: 0.8,
    firstRowDelay: 0.1,
    rowStagger: 0.05,
    tileStagger: 0.05,
    maxTileDelay: 0.15,
    pauseOnHover: true,
    pauseOnFocus: true,
  },

  journey: {
    viewport: { once: true, amount: 0.2 },
    startY: 30,
    duration: 0.6,
    stagger: 0.12,
  },

  contact: {
    flightDuration: 1.2,
    returnDuration: 0.8,
    trailDuration: 1.6,
  },
} as const;

export function getRowDirection(rowIndex: number) {
  return rowIndex % 2 === 0 ? "right" : "left";
}