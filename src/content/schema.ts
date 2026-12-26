export type Division = 'security' | 'monitoring' | 'answering' | 'safety';

export type ImageKey =
  | 'station' | 'equipment' | 'night' | 'answering' | 'field'
  | 'worksite' | 'setup' | 'verification'
  | 'access' | 'wiring' | 'fire' | 'intercom'
  | 'residence' | 'window' | 'property' | 'day' | 'operator';

export interface SiteLink {
  label: string;
  href: string;
}

export interface DetailPage {
  path: string;
  title: string;
  description: string;
  lead: string;
  division: Division;
  image: ImageKey;
  sections: { heading: string; body: string; points?: string[]; link?: SiteLink }[];
  questionTitle?: string;
  nextStep?: string;
  questions?: { question: string; answer: string }[];
  related?: SiteLink[];
  sourceIds?: string[];
}

export interface AnsweringMarket {
  city: string;
  province: string;
  provinceCode: string;
  slug: string;
  legacyName?: string;
  legacyUrl?: string;
  publishedPhone?: { label: string; href: string };
}
