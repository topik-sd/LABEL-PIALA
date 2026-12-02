import { useCallback, useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import {
  DEFAULT_LABEL_DATA,
  type LabelData,
  type TemplateId,
} from './types/label';
import { SidebarEditor } from './components/SidebarEditor';
import { PreviewWorkspace } from './components/PreviewWorkspace';
import { PrintOptionsModal, type ModalKind } from './components/PrintOptionsModal';
import {
  buildAllTemplateItems,
  PrintSheet,
  type ActivePrintJob,
} from './components/PrintSheet';
import {
  downloadA4MultiLabelPdf,
  downloadAllTemplatesPdf,
  downloadLabelPng300Dpi,
  downloadSingleLabelPdf,
} from './lib/exporters';

function applyDynamicPageRule(size: '65x75' | 'a4') {
  const styleId = 'dynamic-print-page-rule';
  let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent =
    size === '65x75'
      ? '@page { size: 65mm 75mm; margin: 0; }'
      : '@page { size: 210mm 297mm; margin: 0; }';
}

export default function App() {
  const [data, setData] = useState<LabelData>(DEFAULT_LABEL_DATA);
  const [templateId, setTemplateId] = useState<TemplateId>('green-royal');
  const [showCuttingGuide, setShowCuttingGuide] = useState<boolean>(true);
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [printJob, setPrintJob] = useState<ActivePrintJob | null>(null);
  const [fontsLoaded, setFontsLoaded] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Re-trigger layout measurement once Google Fonts finish loading
  useEffect(() => {
    if (typeof document !== 'undefined' && document.fonts) {
      void document.fonts.ready.then(() => setFontsLoaded(true));
    }
  }, []);

  const triggerPrint = useCallback((job: ActivePrintJob, pageSize: '65x75' | 'a4') => {
    setErrorMsg(null);
    applyDynamicPageRule(pageSize);
    setPrintJob(job);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  }, []);

  const handlePrintSingle = () => {
    triggerPrint(
      {
        kind: 'single-65x75',
        items: [{ data, templateId }],
        showCutMarks: false,
      },
      '65x75'
    );
  };

  const handleDownloadPng = async () => {
    try {
      setErrorMsg(null);
      setBusyAction('png');
      await downloadLabelPng300Dpi(data, templateId);
    } catch {
      setErrorMsg('Gagal membuat file PNG 300 DPI. Silakan coba lagi.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setErrorMsg(null);
      setBusyAction('pdf');
      await downloadSingleLabelPdf(data, templateId);
    } catch {
      setErrorMsg('Gagal membuat file PDF siap cetak. Silakan coba lagi.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleReset = () => {
    setData(DEFAULT_LABEL_DATA);
    setTemplateId('green-royal');
    setShowCuttingGuide(true);
    setErrorMsg(null);
  };

  const handlePrintAllTemplates65x75 = () => {
    setModalKind(null);
    triggerPrint(
      {
        kind: 'all-65x75',
        items: buildAllTemplateItems(data),
        showCutMarks: false,
      },
      '65x75'
    );
  };

  const handlePrintAllTemplatesA4 = (showCutMarks: boolean) => {
    setModalKind(null);
    triggerPrint(
      {
        kind: 'a4-grid',
        items: buildAllTemplateItems(data),
        showCutMarks,
      },
      'a4'
    );
  };

  const handleDownloadAllTemplatesPdf = async (
    mode: '65x75' | 'a4',
    showCutMarks: boolean
  ) => {
    try {
      setErrorMsg(null);
      setBusyAction('modal-pdf');
      await downloadAllTemplatesPdf(data, mode, showCutMarks);
    } catch {
      setErrorMsg('Gagal mengunduh PDF semua template.');
    } finally {
      setBusyAction(null);
    }
  };

  const buildA4BatchItems = (
    batchMode: 'copies' | 'juara-set',
    copies: number
  ): Array<{ data: LabelData; templateId: TemplateId }> => {
    if (batchMode === 'juara-set') {
      return (['JUARA I', 'JUARA II', 'JUARA III'] as const).map((juara) => ({
        data: { ...data, tingkatJuara: juara },
        templateId,
      }));
    }
    return Array.from({ length: copies }, () => ({ data, templateId }));
  };

  const handlePrintA4Batch = (
    batchMode: 'copies' | 'juara-set',
    copies: number,
    showCutMarks: boolean
  ) => {
    setModalKind(null);
    triggerPrint(
      {
        kind: 'a4-grid',
        items: buildA4BatchItems(batchMode, copies),
        showCutMarks,
      },
      'a4'
    );
  };

  const handleDownloadA4BatchPdf = async (
    batchMode: 'copies' | 'juara-set',
    copies: number,
    showCutMarks: boolean
  ) => {
    try {
      setErrorMsg(null);
      setBusyAction('modal-pdf');
      const items = buildA4BatchItems(batchMode, copies);
      const name =
        batchMode === 'juara-set'
          ? 'paket-juara-1-2-3-lembar-a4.pdf'
          : `label-piala-${copies}x-lembar-a4.pdf`;
      await downloadA4MultiLabelPdf(items, name, showCutMarks);
    } catch {
      setErrorMsg('Gagal mengunduh PDF lembar A4.');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div data-fonts-ready={fontsLoaded ? 'true' : 'false'} className="min-h-screen flex flex-col">
      {/* Main Interactive Studio (hidden during print) */}
      <div className="no-print min-h-screen flex flex-col">
        {/* Top Bar (3-zone clean header) */}
        <header className="bg-white border-b border-[#D6E5DB] px-4 sm:px-6 py-3.5 flex items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#0E5A36] text-[#F5DC84] flex items-center justify-center shrink-0 shadow-xs">
              <Award className="w-4.5 h-4.5" />
            </span>
            <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-[#0D3822] whitespace-nowrap truncate">
              PIALA AWARD LABEL DESIGNER
            </h1>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-[#4C6858] whitespace-nowrap shrink-0">
            <span>Desain Label Piala</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums font-medium text-[#0D3822]">
              6,5 × 7,5 cm
            </span>
            <span aria-hidden="true">·</span>
            <span>Siap Cetak 300 DPI</span>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrintSingle}
              className="px-4 py-2 text-xs font-bold text-white bg-[#0E5A36] hover:bg-[#0A4629] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Cetak Cepat
            </button>
          </div>
        </header>

        {errorMsg && (
          <div
            role="alert"
            className="bg-red-50 border-b border-red-200 px-6 py-2.5 text-xs font-medium text-red-800 flex items-center justify-between"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="underline font-semibold ml-4 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Two-column Workspace */}
        <div className="flex-1 flex flex-col lg:flex-row">
          <SidebarEditor
            data={data}
            templateId={templateId}
            onChangeData={setData}
            onSelectTemplate={setTemplateId}
          />

          <PreviewWorkspace
            data={data}
            templateId={templateId}
            showCuttingGuide={showCuttingGuide}
            onToggleCuttingGuide={setShowCuttingGuide}
            onPrintSingle={handlePrintSingle}
            onDownloadPng={handleDownloadPng}
            onDownloadPdf={handleDownloadPdf}
            onOpenAllTemplatesModal={() => setModalKind('all-templates')}
            onOpenA4ComposerModal={() => setModalKind('a4-composer')}
            onReset={handleReset}
            busyAction={busyAction}
          />
        </div>
      </div>

      {/* Modals */}
      <PrintOptionsModal
        kind={modalKind}
        data={data}
        templateId={templateId}
        onClose={() => setModalKind(null)}
        onPrintAllTemplates65x75={handlePrintAllTemplates65x75}
        onPrintAllTemplatesA4={handlePrintAllTemplatesA4}
        onDownloadAllTemplatesPdf={handleDownloadAllTemplatesPdf}
        onPrintA4Batch={handlePrintA4Batch}
        onDownloadA4BatchPdf={handleDownloadA4BatchPdf}
        busyAction={busyAction}
      />

      {/* Hidden Print Layer (rendered only in @media print) */}
      <PrintSheet job={printJob} />
    </div>
  );
}
