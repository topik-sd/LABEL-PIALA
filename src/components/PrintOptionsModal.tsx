import React, { useState } from 'react';
import { X, Printer, FileText, Scissors } from 'lucide-react';
import type { LabelData, TemplateId } from '../types/label';
import { LABEL_TEMPLATES } from '../lib/templates';
import { LabelSvg } from './LabelSvg';

export type ModalKind = 'all-templates' | 'a4-composer' | null;

interface PrintOptionsModalProps {
  kind: ModalKind;
  data: LabelData;
  templateId: TemplateId;
  onClose: () => void;
  onPrintAllTemplates65x75: () => void;
  onPrintAllTemplatesA4: (showCutMarks: boolean) => void;
  onDownloadAllTemplatesPdf: (mode: '65x75' | 'a4', showCutMarks: boolean) => Promise<void>;
  onPrintA4Batch: (
    batchMode: 'copies' | 'juara-set',
    copies: number,
    showCutMarks: boolean
  ) => void;
  onDownloadA4BatchPdf: (
    batchMode: 'copies' | 'juara-set',
    copies: number,
    showCutMarks: boolean
  ) => Promise<void>;
  busyAction: string | null;
}

export const PrintOptionsModal: React.FC<PrintOptionsModalProps> = ({
  kind,
  data,
  templateId,
  onClose,
  onPrintAllTemplates65x75,
  onPrintAllTemplatesA4,
  onDownloadAllTemplatesPdf,
  onPrintA4Batch,
  onDownloadA4BatchPdf,
  busyAction,
}) => {
  const [allTplFormat, setAllTplFormat] = useState<'a4' | '65x75'>('a4');
  const [batchMode, setBatchMode] = useState<'copies' | 'juara-set'>('copies');
  const [copies, setCopies] = useState<number>(6);
  const [showCutMarks, setShowCutMarks] = useState<boolean>(true);

  if (!kind) return null;

  const isAllTemplates = kind === 'all-templates';

  // Build preview slots for A4 visual sheet (3x3 grid)
  const previewSlots: Array<{ label: string; tplId: TemplateId; juara: LabelData['tingkatJuara'] }> =
    isAllTemplates
      ? LABEL_TEMPLATES.map((t) => ({
          label: t.name,
          tplId: t.id,
          juara: data.tingkatJuara,
        }))
      : batchMode === 'juara-set'
        ? (['JUARA I', 'JUARA II', 'JUARA III'] as const).map((j) => ({
            label: j,
            tplId: templateId,
            juara: j,
          }))
        : Array.from({ length: copies }, (_, i) => ({
            label: `Salinan ${i + 1}`,
            tplId: templateId,
            juara: data.tingkatJuara,
          }));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title-print"
    >
      <div className="bg-white border border-[#D6E5DB] rounded-xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E3EDE7] flex items-center justify-between gap-4">
          <div>
            <h2 id="modal-title-print" className="text-base font-bold text-[#0D3822]">
              {isAllTemplates
                ? 'Cetak & Unduh Semua 5 Template'
                : 'Susun Beberapa Label pada 1 Lembar A4'}
            </h2>
            <p className="text-xs text-[#4C6858] mt-0.5">
              Setiap label tetap dicetak dengan ukuran fisik presisi 65 mm × 75 mm dan jarak potong aman.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="p-2 rounded-lg text-[#4C6858] hover:text-[#0D3822] hover:bg-[#EEF5F0] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left Controls */}
          <div className="md:col-span-5 space-y-4">
            {isAllTemplates ? (
              <div className="space-y-3">
                <span className="block text-xs font-semibold text-[#16422B]">
                  Pilih Format Kertas
                </span>
                <div className="space-y-2">
                  <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#D6E5DB] bg-[#FAFDFB] cursor-pointer hover:border-[#0E5A36]">
                    <input
                      type="radio"
                      name="allTplFormat"
                      checked={allTplFormat === 'a4'}
                      onChange={() => setAllTplFormat('a4')}
                      className="mt-0.5 accent-[#0E5A36]"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#0F2419]">
                        1 Lembar A4 (5 Template Sekaligus)
                      </p>
                      <p className="text-[11px] text-[#516E5E] mt-0.5">
                        Susunan otomatis grid 3×3 di kertas A4 dengan jarak potong antar label.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#D6E5DB] bg-[#FAFDFB] cursor-pointer hover:border-[#0E5A36]">
                    <input
                      type="radio"
                      name="allTplFormat"
                      checked={allTplFormat === '65x75'}
                      onChange={() => setAllTplFormat('65x75')}
                      className="mt-0.5 accent-[#0E5A36]"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#0F2419]">
                        5 Halaman Ukuran Khusus (65 × 75 mm)
                      </p>
                      <p className="text-[11px] text-[#516E5E] mt-0.5">
                        Tiap halaman tepat 65 × 75 mm untuk printer label atau pemotongan presisi.
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#16422B]">
                    Mode Susunan Lembar A4
                  </span>
                  <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#D6E5DB] bg-[#FAFDFB] cursor-pointer hover:border-[#0E5A36]">
                    <input
                      type="radio"
                      name="batchMode"
                      checked={batchMode === 'copies'}
                      onChange={() => setBatchMode('copies')}
                      className="mt-0.5 accent-[#0E5A36]"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#0F2419]">
                        Perbanyak Label Aktif (1–9 Salinan)
                      </p>
                      <p className="text-[11px] text-[#516E5E] mt-0.5">
                        Cetak banyak salinan label yang sedang aktif pada 1 lembar A4.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#D6E5DB] bg-[#FAFDFB] cursor-pointer hover:border-[#0E5A36]">
                    <input
                      type="radio"
                      name="batchMode"
                      checked={batchMode === 'juara-set'}
                      onChange={() => setBatchMode('juara-set')}
                      className="mt-0.5 accent-[#0E5A36]"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#0F2419]">
                        Paket Otomatis Juara I, II &amp; III
                      </p>
                      <p className="text-[11px] text-[#516E5E] mt-0.5">
                        Susun otomatis Juara I, II, dan III berdampingan dalam 1 lembar A4.
                      </p>
                    </div>
                  </label>
                </div>

                {batchMode === 'copies' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="select-a4-copies"
                        className="text-xs font-semibold text-[#16422B]"
                      >
                        Jumlah Label di Lembar A4
                      </label>
                      <span className="text-xs font-mono tabular-nums font-bold text-[#0E5A36]">
                        {copies} label
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 6, 8, 9].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setCopies(n)}
                          className={`py-1.5 text-xs font-mono tabular-nums font-semibold rounded-md border transition-colors cursor-pointer ${
                            copies === n
                              ? 'bg-[#0E5A36] text-white border-[#0E5A36]'
                              : 'bg-white text-[#173F29] border-[#C8DCD0] hover:bg-[#EFF7F2]'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* A4 Cut Marks Option */}
            {(allTplFormat === 'a4' || !isAllTemplates) && (
              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-[#D6E5DB] bg-[#F8FCF9] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCutMarks}
                  onChange={(e) => setShowCutMarks(e.target.checked)}
                  className="accent-[#0E5A36] w-4 h-4"
                />
                <Scissors className="w-4 h-4 text-[#0E5A36] shrink-0" />
                <span className="text-xs font-medium text-[#0F2419]">
                  Sertakan tanda potong sudut (crop marks) di luar area label
                </span>
              </label>
            )}

            {/* Info specs */}
            <div className="p-3 rounded-lg bg-[#F4FAF6] border border-[#D6E5DB] text-[11px] text-[#3D5B4B] space-y-1">
              <p className="font-semibold text-[#0D3822]">Spesifikasi Tata Letak:</p>
              {isAllTemplates && allTplFormat === '65x75' ? (
                <p>Ukuran halaman: 65 mm × 75 mm · 5 halaman terpisah.</p>
              ) : (
                <p>
                  Kertas A4 (210 × 297 mm) · Grid maks 3 × 3 · Jarak potong horizontal 3,5 mm · Jarak potong vertikal 12 mm.
                </p>
              )}
            </div>
          </div>

          {/* Right Live Miniature Sheet Preview */}
          <div className="md:col-span-7 bg-[#EEF5F0] border border-[#D6E5DB] rounded-lg p-4 flex flex-col items-center justify-center">
            {isAllTemplates && allTplFormat === '65x75' ? (
              <div className="grid grid-cols-3 gap-3 w-full max-w-md">
                {LABEL_TEMPLATES.map((tpl) => (
                  <div key={tpl.id} className="flex flex-col items-center gap-1">
                    <div className="w-full aspect-[65/75] bg-white shadow-sm border border-black/10 overflow-hidden">
                      <LabelSvg data={data} templateId={tpl.id} className="w-full h-full block" />
                    </div>
                    <span className="text-[10px] font-medium text-[#355443] truncate max-w-full">
                      {tpl.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="w-full max-w-[270px] aspect-[210/297] bg-white shadow-md border border-[#CBDAD0] p-[4.5%] flex flex-col justify-center">
                <div className="grid grid-cols-3 gap-x-[1.8%] gap-y-[4.2%]">
                  {previewSlots.slice(0, 9).map((slot, idx) => (
                    <div
                      key={idx}
                      className={`relative aspect-[65/75] overflow-hidden ${
                        showCutMarks ? 'ring-1 ring-slate-300' : ''
                      }`}
                    >
                      <LabelSvg
                        data={{ ...data, tingkatJuara: slot.juara }}
                        templateId={slot.tplId}
                        className="w-full h-full block"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
            <p className="mt-2.5 text-[11px] font-mono tabular-nums text-[#4A6857]">
              {isAllTemplates && allTplFormat === '65x75'
                ? '5 halaman × 65 × 75 mm'
                : `Pratinjau Lembar A4 (${previewSlots.length} label × 65 × 75 mm)`}
            </p>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-5 py-4 border-t border-[#E3EDE7] bg-[#FAFDFB] flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#475E51] bg-white border border-[#C8DCD0] rounded-lg hover:bg-[#F3F8F5] transition-colors cursor-pointer whitespace-nowrap"
          >
            Tutup
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => {
              if (isAllTemplates) {
                void onDownloadAllTemplatesPdf(allTplFormat, showCutMarks);
              } else {
                void onDownloadA4BatchPdf(batchMode, copies, showCutMarks);
              }
            }}
            className="btn-gold inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg shadow-xs transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>
              {busyAction === 'modal-pdf' ? 'MEMBUAT PDF...' : 'UNDUH PDF SIAP CETAK'}
            </span>
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => {
              if (isAllTemplates) {
                if (allTplFormat === '65x75') {
                  onPrintAllTemplates65x75();
                } else {
                  onPrintAllTemplatesA4(showCutMarks);
                }
              } else {
                onPrintA4Batch(batchMode, copies, showCutMarks);
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#0E5A36] hover:bg-[#0A4629] rounded-lg shadow-xs transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" />
            <span>CETAK SEKARANG</span>
          </button>
        </div>
      </div>
    </div>
  );
};
