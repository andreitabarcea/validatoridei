import type { CriterionKey, FounderProfile } from '../types';

export interface CriterionMeta {
  key: CriterionKey;
  index: number;
  chapter: 1 | 2 | 3 | 4;
  shortLabel: string;
  question: string;
  subHint: string;
}

export interface ChapterMeta {
  id: 1 | 2 | 3 | 4;
  number: string;
  title: string;
  description: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 1,
    number: '01.',
    title: 'Piață și Competiție',
    description: 'Validarea cererii reale, peisajul competitiv internațional și local, și unghiul real de diferențiere.',
  },
  {
    id: 2,
    number: '02.',
    title: 'Soluție, Resurse și Skilluri',
    description: 'Durabilitatea soluției în timp, resursele de construcție și mentenanță, și potrivirea cu abilitățile tale.',
  },
  {
    id: 3,
    number: '03.',
    title: 'Public Țintă și Poziționare',
    description: 'Claritatea nișei, orientarea B2B și relevanța problemei pe piața locală sau regională.',
  },
  {
    id: 4,
    number: '04.',
    title: 'Monetizare și Acces la Clienți',
    description: 'Cine scoate cardul, cât poate plăti și prin ce canale concrete poți ajunge la primii clienți.',
  },
];

export const CRITERIA_LIST: CriterionMeta[] = [
  {
    key: 'internationalCompetitors',
    index: 1,
    chapter: 1,
    shortLabel: 'Competitori internaționali',
    question: 'Există competitori pe plan internațional?',
    subHint: 'Prezența lor validează piața și arată unde există goluri de acoperit.',
  },
  {
    key: 'localCompetitors',
    index: 2,
    chapter: 1,
    shortLabel: 'Competitori locali',
    question: 'Există competitori pe plan local?',
    subHint: 'Soluții existente în România / piața țintă și cât de bine servesc clienții.',
  },
  {
    key: 'realProblem',
    index: 3,
    chapter: 1,
    shortLabel: 'Problemă reală',
    question: 'Este o soluție la o problemă reală?',
    subHint: 'Frecvența, urgența și costul real al problemei pentru utilizator.',
  },
  {
    key: 'differentiation',
    index: 4,
    chapter: 1,
    shortLabel: 'Diferențiere',
    question: 'Ne putem diferenția soluția față de competiție?',
    subHint: 'Avantaj concret: integrare locală, nișare, UX, viteză, preț sau automatizare.',
  },
  {
    key: 'longTermVsTrend',
    index: 5,
    chapter: 2,
    shortLabel: 'Termen lung vs. trend',
    question: 'Soluția / proiectul rezolvă problema pe termen lung?',
    subHint: 'Urmează doar un trend trecător sau rezolvă o nevoie structurală pe termen lung.',
  },
  {
    key: 'resources',
    index: 6,
    chapter: 2,
    shortLabel: 'Resurse (acum și viitor)',
    question: 'Am resursele necesare pentru dezvoltare și mentenanță?',
    subHint: 'Resurse pe moment pentru creare + resurse pe viitor pentru a menține proiectul.',
  },
  {
    key: 'skillsMatch',
    index: 7,
    chapter: 2,
    shortLabel: 'Skilluri necesare',
    question: 'Am skillurile necesare? (web dev, AI, marketing, data mining etc.)',
    subHint: 'Corelare directă cu profilul tău tehnic și de business.',
  },
  {
    key: 'nicheAudience',
    index: 8,
    chapter: 3,
    shortLabel: 'Public de nișă',
    question: 'Este ideea / proiectul pentru un public de nișă?',
    subHint: 'O nișă clară reduce costul de achiziție și crește rata de conversie.',
  },
  {
    key: 'isB2B',
    index: 9,
    chapter: 3,
    shortLabel: 'Model B2B',
    question: 'Este un proiect adresat B2B?',
    subHint: 'Companiile plătesc mai ușor când economisesc timp, bani sau risc legal.',
  },
  {
    key: 'localProblemTarget',
    index: 10,
    chapter: 3,
    shortLabel: 'Problemă locală și audiență',
    question: 'Este un proiect care rezolvă o problemă locală? (cui ne adresăm)',
    subHint: 'Specific legislativ, fiscal, lingvistic sau operațional și segmentul exact vizat.',
  },
  {
    key: 'whoPaysAndHowMuch',
    index: 11,
    chapter: 4,
    shortLabel: 'Cine plătește și cât',
    question: 'Cine plătește și cât?',
    subHint: 'Decidentul bugetului, modelul de preț și valoarea lunară/anuală estimată.',
  },
  {
    key: 'canReachCustomers',
    index: 12,
    chapter: 4,
    shortLabel: 'Acces la clienți',
    question: 'Putem ajunge la clienți?',
    subHint: 'Canale concrete, repetabile și accesibile pentru primii 10–50 de clienți.',
  },
];

export const AVAILABLE_SKILLS = [
  'Web Development',
  'AI / LLM & Automatizări',
  'Marketing Digital & Copywriting',
  'Data Mining & Web Scraping',
  'Design UI/UX',
  'Vânzări B2B & Outreach',
  'SEO & Content',
  'Mobile Development',
  'No-Code / Integrări API',
  'Analiză de Date & BI',
];

export const DEFAULT_FOUNDER_PROFILE: FounderProfile = {
  skills: ['Web Development', 'AI / LLM & Automatizări', 'Marketing Digital & Copywriting', 'Data Mining & Web Scraping'],
  customSkills: '',
  availableBudget: '500_2000',
  weeklyHours: '10_20',
  teamSetup: 'solo',
  primaryMarket: 'România (cu potențial de extindere UE)',
  maintenanceCapacity: 'Pot dedica 5–10 ore/săptămână mentenanței după lansare și prefer costuri operaționale mici (sub 150 €/lună).',
  notes: '',
};

export const BUDGET_LABELS: Record<FounderProfile['availableBudget'], string> = {
  under_500: 'Sub 500 € (bootstrapped strict)',
  '500_2000': '500 – 2.000 €',
  '2000_10000': '2.000 – 10.000 €',
  over_10000: 'Peste 10.000 €',
};

export const HOURS_LABELS: Record<FounderProfile['weeklyHours'], string> = {
  under_10: 'Sub 10 ore / săptămână',
  '10_20': '10 – 20 ore / săptămână',
  '20_40': '20 – 40 ore / săptămână',
  full_time: 'Full-time (40+ ore / săptămână)',
};

export const TEAM_LABELS: Record<FounderProfile['teamSetup'], string> = {
  solo: 'Fondator solo',
  co_founder: '2 co-fondatori',
  small_team: 'Echipă mică (3–5 persoane)',
};

export const DOMAIN_PRESETS = [
  'SaaS B2B pentru IMM-uri din România',
  'Automatizări AI pentru clinici și cabinete',
  'Data mining & monitorizare piețe / licitații',
  'Tool-uri pentru e-commerce & curierat',
  'Soluții pentru contabilitate, fiscalitate și e-Factura',
  'Software pentru firme de construcții și imobiliare',
];
