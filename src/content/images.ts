import type { ImageKey } from './schema';

type ImageSize = readonly [number, number];
interface SiteImage { wide: ImageSize; compact: ImageSize; alt: string; compactAvif?: boolean; wideAvif?: boolean; widePath?: string; }

export const images: Record<ImageKey, SiteImage> = {
  residence: { wide: [1200, 1480], compact: [800, 610], alt: 'Lit windows in an apartment building at dusk', compactAvif: true, wideAvif: true },
  window: { wide: [1200, 1280], compact: [800, 540], alt: 'A closer look at the lights in the apartment windows', compactAvif: true, wideAvif: true },
  property: { wide: [1400, 788], compact: [800, 450], alt: 'The roofline and entrance of a house at dusk', widePath: '/optics/property.webp' },
  day: { wide: [1440, 612], compact: [720, 900], alt: 'Afternoon light across the loading doors of a warehouse' },
  operator: { wide: [1440, 940], compact: [720, 820], alt: 'A person listening to a call on a headset' },
  station: { wide: [1600, 1067], compact: [780, 780], alt: 'An operator at a desk surrounded by video monitors' },
  equipment: { wide: [1440, 980], compact: [720, 780], alt: 'A surveillance camera mounted on a concrete wall', compactAvif: true, wideAvif: true },
  night: { wide: [1440, 840], compact: [720, 750], alt: 'An industrial building with its exterior lights on after dark', compactAvif: true, wideAvif: true },
  answering: { wide: [1440, 900], compact: [720, 790], alt: 'A person answering a telephone at a desk' },
  field: { wide: [1440, 920], compact: [720, 800], alt: 'A worker with a hard hat speaking into a handheld radio' },
  worksite: { wide: [1440, 875], compact: [720, 800], alt: 'A hard-hatted worker seen from behind on an industrial site' },
  setup: { wide: [1440, 640], compact: [720, 560], alt: 'A technician connecting a surveillance camera with a screwdriver' },
  verification: { wide: [1440, 640], compact: [720, 560], alt: 'Operators in silhouette behind wide security-monitoring screens' },
  access: { wide: [1440, 980], compact: [720, 780], alt: 'Hands using an access keypad on a wooden door' },
  intercom: { wide: [1584, 1656], compact: [792, 828], alt: 'A receiver symbol and a red light ring below the speaker', compactAvif: true, wideAvif: true },
  wiring: { wide: [1440, 980], compact: [720, 780], alt: 'A technician working with cables inside an open control cabinet' },
  fire: { wide: [1440, 980], compact: [720, 780], alt: 'A red manual fire alarm mounted on a concrete wall' },
};
