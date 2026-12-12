import type { ImageKey } from './schema';

type ImageSize = readonly [number, number];
interface SiteImage { wide: ImageSize; compact: ImageSize; alt: string; compactAvif?: boolean; }

export const images: Record<ImageKey, SiteImage> = {
  station: { wide: [1600, 1067], compact: [780, 780], alt: 'An operator at a desk surrounded by video monitors' },
  voice: { wide: [1024, 1536], compact: [780, 900], alt: 'An operator wearing a telephone headset at a desk' },
  day: { wide: [1440, 612], compact: [720, 900], alt: 'Sunlight and shadow across the concrete bays of an industrial building' },
  equipment: { wide: [1440, 980], compact: [720, 780], alt: 'A surveillance camera mounted on a concrete wall', compactAvif: true },
  night: { wide: [1440, 840], compact: [720, 750], alt: 'An industrial building with its exterior lights on after dark' },
  answering: { wide: [1440, 900], compact: [720, 790], alt: 'A person answering a telephone at a desk' },
  field: { wide: [1440, 920], compact: [720, 800], alt: 'A worker with a hard hat speaking into a handheld radio' },
  worksite: { wide: [1440, 875], compact: [720, 800], alt: 'A hard-hatted worker seen from behind on an industrial site' },
  operator: { wide: [1440, 940], compact: [720, 820], alt: 'An operator wearing a headset at a workstation' },
  region: { wide: [1440, 780], compact: [720, 760], alt: 'Vancouver waterfront with mountains beyond' },
  setup: { wide: [1440, 640], compact: [720, 560], alt: 'A technician connecting a surveillance camera with a screwdriver' },
  verification: { wide: [1440, 640], compact: [720, 560], alt: 'Operators in silhouette behind wide security-monitoring screens' },
  access: { wide: [1440, 980], compact: [720, 780], alt: 'Hands using an access keypad on a wooden door' },
  wiring: { wide: [1440, 980], compact: [720, 780], alt: 'A technician working with cables inside an open control cabinet' },
  fire: { wide: [1440, 980], compact: [720, 780], alt: 'A red manual fire alarm mounted on a concrete wall' },
};
