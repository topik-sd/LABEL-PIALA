export type JuaraLevel =
  | 'JUARA I'
  | 'JUARA II'
  | 'JUARA III'
  | 'JUARA HARAPAN I'
  | 'JUARA HARAPAN II'
  | 'JUARA HARAPAN III'
  | 'JUARA UMUM I'
  | 'JUARA UMUM II'
  | 'JUARA UMUM III';

export type TemplateId =
  | 'gold-luxury'
  | 'green-royal'
  | 'classic-award'
  | 'modern-trophy'
  | 'premium-champion';

export interface LabelData {
  namaSekolah: string;
  judulLomba: string;
  tingkatJuara: JuaraLevel;
  keterangan: string;
  tahun: string;
  logoDataUrl: string | null;
}

export const JUARA_OPTIONS: JuaraLevel[] = [
  'JUARA I',
  'JUARA II',
  'JUARA III',
  'JUARA HARAPAN I',
  'JUARA HARAPAN II',
  'JUARA HARAPAN III',
  'JUARA UMUM I',
  'JUARA UMUM II',
  'JUARA UMUM III',
];

export const DEFAULT_LABEL_DATA: LabelData = {
  namaSekolah: 'SD NEGERI 1 MOLINOW',
  judulLomba: 'LOMBA GERAK JALAN',
  tingkatJuara: 'JUARA I',
  keterangan: '',
  tahun: '2026',
  logoDataUrl: null,
};

export type PrintMode =
  | 'single-65x75'
  | 'all-templates-65x75'
  | 'a4-copies'
  | 'a4-all-templates'
  | 'a4-juara-set';

export interface PrintConfig {
  mode: PrintMode;
  a4Copies: number; // 1 to 9 for a4-copies
  showA4CutGuides: boolean;
}
