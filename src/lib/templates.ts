import type { TemplateId } from '../types/label';

export interface GoldGradientStops {
  start: string;
  mid1: string;
  center: string;
  mid2: string;
  end: string;
}

export interface LabelTemplateConfig {
  id: TemplateId;
  name: string;
  subtitle: string;
  swatchPrimary: string;
  swatchSecondary: string;
  swatchAccent: string;
  bgBase: string;
  bgCenterGlow: string;
  hasInnerPanel: boolean;
  innerPanelBg: string;
  innerPanelBorder: string;
  hasTopBand: boolean;
  topBandBg: string;
  hasPattern: 'none' | 'diamond-lattice' | 'radial-sunburst';
  patternColor: string;
  patternOpacity: number;
  frameStyle: 'double-filigree' | 'royal-triple' | 'classic-emerald' | 'modern-geometric' | 'champion-crest';
  ornamentVariant: 'trophy' | 'crown-trophy' | 'laurel-trophy' | 'modern-trophy' | 'royal-crown-stars';
  goldGradient: GoldGradientStops;
  borderPrimaryColor: string;
  borderSecondaryColor: string;
  juaraBoxBg: string | null;
  juaraBoxBorder: string | null;
  juaraTextColor: string;
  juaraUseGoldGradient: boolean;
  schoolTextColor: string;
  competitionTextColor: string;
  noteTextColor: string;
  yearTextColor: string;
  dividerColor: string;
  starColor: string;
  fontJuara: string;
  fontSchool: string;
  fontCompetition: string;
  fontMeta: string;
}

export const METALLIC_GOLD_BRIGHT: GoldGradientStops = {
  start: '#9B7011',
  mid1: '#F7E394',
  center: '#D4AF37',
  mid2: '#FFF3BA',
  end: '#8E640C',
};

export const METALLIC_GOLD_ANTIQUE: GoldGradientStops = {
  start: '#7C5809',
  mid1: '#D8B44B',
  center: '#B3871A',
  mid2: '#EFD57E',
  end: '#745107',
};

export const LABEL_TEMPLATES: LabelTemplateConfig[] = [
  {
    id: 'gold-luxury',
    name: 'Gold Luxury',
    subtitle: 'Emas metalik & hitam elegan',
    swatchPrimary: '#0E1012',
    swatchSecondary: '#D4AF37',
    swatchAccent: '#FFF3BA',
    bgBase: '#0A0B0D',
    bgCenterGlow: '#1B1914',
    hasInnerPanel: false,
    innerPanelBg: 'transparent',
    innerPanelBorder: 'transparent',
    hasTopBand: false,
    topBandBg: 'transparent',
    hasPattern: 'radial-sunburst',
    patternColor: '#D4AF37',
    patternOpacity: 0.06,
    frameStyle: 'double-filigree',
    ornamentVariant: 'trophy',
    goldGradient: METALLIC_GOLD_BRIGHT,
    borderPrimaryColor: '#D4AF37',
    borderSecondaryColor: '#8A6712',
    juaraBoxBg: null,
    juaraBoxBorder: null,
    juaraTextColor: '#F5DE8A',
    juaraUseGoldGradient: true,
    schoolTextColor: '#FAF4E1',
    competitionTextColor: '#E5CA78',
    noteTextColor: '#C5B88E',
    yearTextColor: '#F2D679',
    dividerColor: '#C99E2C',
    starColor: '#F4DC82',
    fontJuara: "'Cinzel', 'Playfair Display', Georgia, serif",
    fontSchool: "'Cinzel', 'Playfair Display', Georgia, serif",
    fontCompetition: "'Plus Jakarta Sans', sans-serif",
    fontMeta: "'Cinzel', Georgia, serif",
  },
  {
    id: 'green-royal',
    name: 'Green Royal',
    subtitle: 'Hijau tua kerajaan & emas',
    swatchPrimary: '#0A3622',
    swatchSecondary: '#D4AF37',
    swatchAccent: '#FFFFFF',
    bgBase: '#072718',
    bgCenterGlow: '#10492E',
    hasInnerPanel: false,
    innerPanelBg: 'transparent',
    innerPanelBorder: 'transparent',
    hasTopBand: false,
    topBandBg: 'transparent',
    hasPattern: 'diamond-lattice',
    patternColor: '#D4AF37',
    patternOpacity: 0.08,
    frameStyle: 'royal-triple',
    ornamentVariant: 'crown-trophy',
    goldGradient: METALLIC_GOLD_BRIGHT,
    borderPrimaryColor: '#DFBC4D',
    borderSecondaryColor: '#A67F1B',
    juaraBoxBg: null,
    juaraBoxBorder: null,
    juaraTextColor: '#FCEB9A',
    juaraUseGoldGradient: true,
    schoolTextColor: '#FFFFFF',
    competitionTextColor: '#F3DC8B',
    noteTextColor: '#D6E7DD',
    yearTextColor: '#FCEB9A',
    dividerColor: '#D4AF37',
    starColor: '#F8E38B',
    fontJuara: "'Cinzel', 'Playfair Display', Georgia, serif",
    fontSchool: "'Plus Jakarta Sans', sans-serif",
    fontCompetition: "'Playfair Display', Georgia, serif",
    fontMeta: "'Cinzel', Georgia, serif",
  },
  {
    id: 'classic-award',
    name: 'Classic Award',
    subtitle: 'Putih gading, emas & klasik',
    swatchPrimary: '#FCFBF6',
    swatchSecondary: '#0E4229',
    swatchAccent: '#B88918',
    bgBase: '#F9F6EC',
    bgCenterGlow: '#FFFFFF',
    hasInnerPanel: true,
    innerPanelBg: '#FFFFFF',
    innerPanelBorder: '#C79E2E',
    hasTopBand: false,
    topBandBg: 'transparent',
    hasPattern: 'none',
    patternColor: '#C79E2E',
    patternOpacity: 0,
    frameStyle: 'classic-emerald',
    ornamentVariant: 'laurel-trophy',
    goldGradient: METALLIC_GOLD_ANTIQUE,
    borderPrimaryColor: '#0E4229',
    borderSecondaryColor: '#C49A2B',
    juaraBoxBg: null,
    juaraBoxBorder: null,
    juaraTextColor: '#0B3722',
    juaraUseGoldGradient: false,
    schoolTextColor: '#11291D',
    competitionTextColor: '#8B650D',
    noteTextColor: '#3F5A4C',
    yearTextColor: '#0B3722',
    dividerColor: '#B88D20',
    starColor: '#C49A2B',
    fontJuara: "'Playfair Display', Georgia, serif",
    fontSchool: "'Cinzel', 'Playfair Display', Georgia, serif",
    fontCompetition: "'Plus Jakarta Sans', sans-serif",
    fontMeta: "'Playfair Display', Georgia, serif",
  },
  {
    id: 'modern-trophy',
    name: 'Modern Trophy',
    subtitle: 'Minimalis modern putih & hijau',
    swatchPrimary: '#FFFFFF',
    swatchSecondary: '#0F4D30',
    swatchAccent: '#D4AF37',
    bgBase: '#FFFFFF',
    bgCenterGlow: '#FFFFFF',
    hasInnerPanel: false,
    innerPanelBg: 'transparent',
    innerPanelBorder: 'transparent',
    hasTopBand: true,
    topBandBg: '#0D432A',
    hasPattern: 'none',
    patternColor: '#0D432A',
    patternOpacity: 0,
    frameStyle: 'modern-geometric',
    ornamentVariant: 'modern-trophy',
    goldGradient: METALLIC_GOLD_BRIGHT,
    borderPrimaryColor: '#C99F2C',
    borderSecondaryColor: '#0D432A',
    juaraBoxBg: '#F4F9F6',
    juaraBoxBorder: '#D4AF37',
    juaraTextColor: '#0A3521',
    juaraUseGoldGradient: false,
    schoolTextColor: '#0E1F16',
    competitionTextColor: '#135737',
    noteTextColor: '#4E6357',
    yearTextColor: '#0D432A',
    dividerColor: '#D4AF37',
    starColor: '#D4AF37',
    fontJuara: "'Plus Jakarta Sans', sans-serif",
    fontSchool: "'Plus Jakarta Sans', sans-serif",
    fontCompetition: "'Plus Jakarta Sans', sans-serif",
    fontMeta: "'Plus Jakarta Sans', sans-serif",
  },
  {
    id: 'premium-champion',
    name: 'Premium Champion',
    subtitle: 'Eksklusif mahkota & piala',
    swatchPrimary: '#0B3320',
    swatchSecondary: '#FAF6E8',
    swatchAccent: '#D4AF37',
    bgBase: '#0A2E1D',
    bgCenterGlow: '#12492F',
    hasInnerPanel: true,
    innerPanelBg: '#FCF9EF',
    innerPanelBorder: '#D4AF37',
    hasTopBand: false,
    topBandBg: 'transparent',
    hasPattern: 'diamond-lattice',
    patternColor: '#F3D97E',
    patternOpacity: 0.09,
    frameStyle: 'champion-crest',
    ornamentVariant: 'royal-crown-stars',
    goldGradient: METALLIC_GOLD_BRIGHT,
    borderPrimaryColor: '#E1C052',
    borderSecondaryColor: '#9C7313',
    juaraBoxBg: '#0B3521',
    juaraBoxBorder: '#D4AF37',
    juaraTextColor: '#FBE896',
    juaraUseGoldGradient: true,
    schoolTextColor: '#0D291B',
    competitionTextColor: '#8B640D',
    noteTextColor: '#41574B',
    yearTextColor: '#0C2F1E',
    dividerColor: '#C69C2B',
    starColor: '#D4AF37',
    fontJuara: "'Cinzel', 'Playfair Display', Georgia, serif",
    fontSchool: "'Cinzel', 'Playfair Display', Georgia, serif",
    fontCompetition: "'Plus Jakarta Sans', sans-serif",
    fontMeta: "'Cinzel', Georgia, serif",
  },
];

export function getTemplateById(id: TemplateId): LabelTemplateConfig {
  return LABEL_TEMPLATES.find((t) => t.id === id) ?? LABEL_TEMPLATES[0];
}
