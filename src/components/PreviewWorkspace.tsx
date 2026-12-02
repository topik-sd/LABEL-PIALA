import React, { useState } from 'react';
import {
  Printer,
  Download,
  FileText,
  Layers,
  Grid2x2,
  RotateCcw,
  Scissors,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { LabelData, TemplateId } from '../types/label';
import { getTemplateById } from '../lib/templates';
import { LabelSvg } from './LabelSvg';

interface PreviewWorkspaceProps {
  data: LabelData;
  templateId: TemplateId;
  showCuttingGuide: boolean;
  onToggleCuttingGuide: (show: boolean) => void;
  onPrintSingle: () => void;
  onDownloadPng: () => Promise<void>;
  onDownloadPdf: () => Promise<void>;
  onOpenAllTemplatesModal: () => void;
  onOpenA4ComposerModal: () => void;
  onReset: () => void;
  busyAction: string | null;
}

const ZOOM_LEVELS = [0.75, 1, 1.25] as const;

export const PreviewWorkspace: React.FC<PreviewWorkspaceProps> = ({
  data,
  templateId,
  showCuttingGuide,
  onToggleCuttingGuide,
  onPrintSingle,
  onDownloadPng,
  onDownloadPdf,
  onOpenAllTemplatesModal,
  onOpenA4ComposerModal,
  onReset,
  busyAction,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const template = getTemplateById(templateId);

  // Base visual display width at 100% zoom = 325px (representing 6.5 cm -> 50px/cm)
  // Height automatically stays exact 65:75 ratio = 375px
  const displayWidthPx = Math.round(325 * zoom);

  return (
    <main className="flex-1 flex flex-col min-w-0 bg-[#F6FAF7]">
      {/* Workspace Toolbar */}
      <div className="bg-white border-b border-[#D6E5DB] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#3D5B4B]">
          <span className="font-semibold text-[#0D3822]">Pratinjau Langsung</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums font-medium text-[#0E5A36]">
            6,5 × 7,5 cm (65 × 75 mm)
          </span>
          <span aria-hidden="true">·</span>
          <span>Orientasi Portrait</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">300 DPI</span>
          <span aria-hidden="true">·</span>
          <span>Template: {template.name}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Cutting Guide Toggle */}
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#173F29] cursor-pointer select-none px-2.5 py-1.5 rounded-md border border-[#D6E5DB] bg-[#F8FCF9] hover:bg-[#EEF7F1] transition-colors">
            <input
              type="checkbox"
              checked={showCuttingGuide}
              onChange={(e) => onToggleCuttingGuide(e.target.checked)}
              className="accent-[#0E5A36] w-3.5 h-3.5 cursor-pointer"
            />
            <Scissors className="w-3.5 h-3.5 text-[#0E5A36]" />
            <span className="whitespace-nowrap">Batas Potong</span>
          </label>

          {/* Zoom Segmented Control */}
          <div
            className="inline-flex items-center bg-[#EEF5F0] p-0.5 rounded-lg border border-[#D6E5DB]"
            role="group"
            aria-label="Skala pratinjau"
          >
            <span className="px-1.5 text-[#496A57]" aria-hidden="true">
              {zoom < 1 ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
            </span>
            {ZOOM_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setZoom(lvl)}
                className={`px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  zoom === lvl
                    ? 'bg-white text-[#0D3822] shadow-xs'
                    : 'text-[#4C6858] hover:text-[#0D3822]'
                }`}
              >
                {Math.round(lvl * 100)}%
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#475E51] bg-white border border-[#D6E5DB] rounded-lg hover:bg-[#F3F8F5] hover:text-[#0D3822] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Desain</span>
          </button>
        </div>
      </div>

      {/* Center Live Preview Canvas */}
      <div className="flex-1 studio-canvas-bg p-6 sm:p-10 flex flex-col items-center justify-center overflow-auto min-h-[470px]">
        <div className="relative flex flex-col items-center">
          {/* Top physical dimension ruler */}
          {showCuttingGuide && (
            <div
              className="mb-2 flex items-center justify-between text-[11px] font-mono tabular-nums font-semibold text-[#0E5A36] select-none"
              style={{ width: `${displayWidthPx}px`, maxWidth: '100%' }}
            >
              <span>├</span>
              <span>Lebar 6,5 cm (65 mm)</span>
              <span>┤</span>
            </div>
          )}

          <div className="relative flex items-center">
            {/* Left physical dimension ruler */}
            {showCuttingGuide && (
              <div
                className="hidden sm:flex flex-col items-center justify-between mr-2.5 text-[11px] font-mono tabular-nums font-semibold text-[#0E5A36] select-none"
                style={{ height: `${Math.round((displayWidthPx * 75) / 65)}px` }}
              >
                <span>┬</span>
                <span className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap">
                  Tinggi 7,5 cm (75 mm)
                </span>
                <span>┴</span>
              </div>
            )}

            {/* Outer cutting guide mat (does NOT print) */}
            <div
              className={`relative transition-all duration-150 ${
                showCuttingGuide
                  ? 'p-3 sm:p-3.5 bg-white/85 border border-dashed border-emerald-700/55 shadow-sm'
                  : 'p-0'
              }`}
            >
              {/* Corner crop mark ticks for cutting guide */}
              {showCuttingGuide && (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-3 sm:left-3.5 w-px h-2.5 bg-emerald-700/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-3 sm:top-3.5 left-0 h-px w-2.5 bg-emerald-700/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-3 sm:right-3.5 w-px h-2.5 bg-emerald-700/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-3 sm:top-3.5 right-0 h-px w-2.5 bg-emerald-700/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-3 sm:left-3.5 w-px h-2.5 bg-emerald-700/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 sm:bottom-3.5 left-0 h-px w-2.5 bg-emerald-700/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 right-3 sm:right-3.5 w-px h-2.5 bg-emerald-700/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 sm:bottom-3.5 right-0 h-px w-2.5 bg-emerald-700/75"
                  />
                </>
              )}

              {/* Exact 65:75 Physical Ratio Label Card */}
              <div
                className="relative aspect-[65/75] shadow-[0_14px_34px_-10px_rgba(11,53,33,0.28)] bg-white overflow-hidden"
                style={{ width: `min(${displayWidthPx}px, calc(100vw - 64px))` }}
              >
                <LabelSvg data={data} templateId={templateId} className="w-full h-full block" />

                {showCuttingGuide && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 border border-dashed border-emerald-500/60"
                  />
                )}
              </div>
            </div>
          </div>

          {showCuttingGuide && (
            <p className="mt-3 text-[11px] text-[#4C6858] text-center">
              Garis putus-putus adalah batas potong (cutting guide) dan tidak ikut tercetak pada hasil akhir.
            </p>
          )}
        </div>
      </div>

      {/* Bottom Action Dock: Print & Download Controls */}
      <div className="bg-white border-t border-[#D6E5DB] px-4 sm:px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {/* 1. CETAK LABEL (65x75mm) */}
            <button
              type="button"
              onClick={onPrintSingle}
              disabled={busyAction !== null}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold tracking-wide text-white bg-[#0E5A36] hover:bg-[#0A4629] disabled:opacity-60 rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>CETAK LABEL</span>
            </button>

            {/* 2. DOWNLOAD PNG 300 DPI */}
            <button
              type="button"
              onClick={onDownloadPng}
              disabled={busyAction !== null}
              className="btn-gold inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold tracking-wide disabled:opacity-60 rounded-lg shadow-xs transition-all cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {busyAction === 'png' ? 'MENYIAPKAN PNG...' : 'DOWNLOAD PNG 300 DPI'}
              </span>
            </button>

            {/* 3. DOWNLOAD PDF SIAP CETAK */}
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={busyAction !== null}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold tracking-wide text-white bg-[#136941] hover:bg-[#0E5132] disabled:opacity-60 rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>
                {busyAction === 'pdf' ? 'MENYIAPKAN PDF...' : 'DOWNLOAD PDF SIAP CETAK'}
              </span>
            </button>

            {/* 4. CETAK SEMUA TEMPLATE */}
            <button
              type="button"
              onClick={onOpenAllTemplatesModal}
              disabled={busyAction !== null}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold tracking-wide text-[#0E5A36] bg-[#EFF8F3] hover:bg-[#E1F2E8] border border-[#9CC5AC] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>CETAK SEMUA TEMPLATE</span>
            </button>
          </div>

          {/* Secondary Row: A4 Multi-Label Batch Print/PDF */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[#EBF2EE]">
            <p className="text-xs text-[#4C6858]">
              Cetak langsung menggunakan ukuran kertas presisi{' '}
              <span className="font-mono tabular-nums font-semibold text-[#0F2419]">
                65 mm × 75 mm
              </span>
              , atau susun hingga 9 label pada 1 lembar A4.
            </p>
            <button
              type="button"
              onClick={onOpenA4ComposerModal}
              disabled={busyAction !== null}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#6F5008] bg-[#FCF7E3] hover:bg-[#F7ECC4] border border-[#DEC06A] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Grid2x2 className="w-3.5 h-3.5 shrink-0" />
              <span>Susun &amp; Cetak Beberapa Label di 1 Lembar A4</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
