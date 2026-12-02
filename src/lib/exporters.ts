import { jsPDF } from 'jspdf';
import type { LabelData, TemplateId } from '../types/label';
import { renderLabelToCanvas } from './canvasRenderer';
import { LABEL_TEMPLATES } from './templates';

// Exact 300 DPI pixel dimensions for 6.5 cm x 7.5 cm (65 mm x 75 mm)
export const DPI_300_WIDTH = Math.round((6.5 / 2.54) * 300); // 768 px
export const DPI_300_HEIGHT = Math.round((7.5 / 2.54) * 300); // 886 px

// Ultra-crisp 600 DPI dimensions for embedding into print-ready PDF
export const DPI_600_WIDTH = Math.round((6.5 / 2.54) * 600); // 1535 px
export const DPI_600_HEIGHT = Math.round((7.5 / 2.54) * 600); // 1772 px

function sanitizeFilename(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'label-piala'
  );
}

// CRC32 table for PNG pHYs chunk injection (sets true 300 DPI metadata)
const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function injectPngDpiMetadata(pngBytes: Uint8Array, dpi: number): Uint8Array {
  const ppm = Math.round(dpi / 0.0254); // 11811 px/m for 300 DPI

  // Build 21-byte pHYs chunk: 4B length + 4B type + 9B data + 4B CRC
  const phys = new Uint8Array(21);
  const view = new DataView(phys.buffer);
  view.setUint32(0, 9, false); // data length
  phys[4] = 0x70; // 'p'
  phys[5] = 0x48; // 'H'
  phys[6] = 0x59; // 'Y'
  phys[7] = 0x73; // 's'
  view.setUint32(8, ppm, false); // X pixels per unit
  view.setUint32(12, ppm, false); // Y pixels per unit
  phys[16] = 1; // unit specifier: 1 = meter
  const crc = crc32(phys.subarray(4, 17));
  view.setUint32(17, crc, false);

  // PNG signature (8 bytes) + IHDR chunk (4 + 4 + 13 + 4 = 25 bytes) = offset 33
  const insertOffset = 33;
  const result = new Uint8Array(pngBytes.length + phys.length);
  result.set(pngBytes.subarray(0, insertOffset), 0);
  result.set(phys, insertOffset);
  result.set(pngBytes.subarray(insertOffset), insertOffset + phys.length);
  return result;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function renderLabelPngDataUrl(
  data: LabelData,
  templateId: TemplateId,
  widthPx = DPI_600_WIDTH,
  heightPx = DPI_600_HEIGHT
): Promise<string> {
  const canvas = document.createElement('canvas');
  await renderLabelToCanvas(canvas, data, templateId, widthPx, heightPx);
  return canvas.toDataURL('image/png');
}

export async function downloadLabelPng300Dpi(
  data: LabelData,
  templateId: TemplateId
): Promise<void> {
  const canvas = document.createElement('canvas');
  await renderLabelToCanvas(canvas, data, templateId, DPI_300_WIDTH, DPI_300_HEIGHT);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Gagal membuat file PNG.');

  const rawBuffer = new Uint8Array(await blob.arrayBuffer());
  const withDpi = injectPngDpiMetadata(rawBuffer, 300);
  const dpiBlob = new Blob([withDpi.buffer as ArrayBuffer], { type: 'image/png' });

  const fileSlug = sanitizeFilename(`${data.tingkatJuara}-${data.namaSekolah}`);
  triggerBlobDownload(dpiBlob, `${fileSlug}-300dpi-65x75mm.png`);
}

export async function downloadSingleLabelPdf(
  data: LabelData,
  templateId: TemplateId
): Promise<void> {
  const imgData = await renderLabelPngDataUrl(data, templateId, DPI_600_WIDTH, DPI_600_HEIGHT);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [65, 75],
    compress: true,
  });

  doc.addImage(imgData, 'PNG', 0, 0, 65, 75, undefined, 'FAST');

  const fileSlug = sanitizeFilename(`${data.tingkatJuara}-${data.namaSekolah}`);
  doc.save(`${fileSlug}-65x75mm.pdf`);
}

export async function downloadAllTemplatesPdf(
  data: LabelData,
  layoutMode: '65x75' | 'a4',
  showCutMarks = true
): Promise<void> {
  if (layoutMode === '65x75') {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [65, 75],
      compress: true,
    });

    for (let i = 0; i < LABEL_TEMPLATES.length; i++) {
      if (i > 0) doc.addPage([65, 75], 'portrait');
      const imgData = await renderLabelPngDataUrl(
        data,
        LABEL_TEMPLATES[i].id,
        DPI_600_WIDTH,
        DPI_600_HEIGHT
      );
      doc.addImage(imgData, 'PNG', 0, 0, 65, 75, undefined, 'FAST');
    }

    const fileSlug = sanitizeFilename(`${data.tingkatJuara}-${data.namaSekolah}`);
    doc.save(`${fileSlug}-semua-template-65x75mm.pdf`);
    return;
  }

  // A4 mode containing all 5 templates cleanly spaced on 210x297mm
  const items = await Promise.all(
    LABEL_TEMPLATES.map(async (tpl) => ({
      imgData: await renderLabelPngDataUrl(data, tpl.id, DPI_300_WIDTH, DPI_300_HEIGHT),
    }))
  );
  saveA4PdfFromImages(
    items.map((x) => x.imgData),
    sanitizeFilename(`${data.tingkatJuara}-${data.namaSekolah}-semua-template-a4.pdf`),
    showCutMarks
  );
}

export async function downloadA4MultiLabelPdf(
  items: Array<{ data: LabelData; templateId: TemplateId }>,
  filename: string,
  showCutMarks = true
): Promise<void> {
  const images = await Promise.all(
    items.map((item) =>
      renderLabelPngDataUrl(item.data, item.templateId, DPI_300_WIDTH, DPI_300_HEIGHT)
    )
  );
  saveA4PdfFromImages(images, filename, showCutMarks);
}

function saveA4PdfFromImages(
  images: string[],
  filename: string,
  showCutMarks: boolean
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4', // 210mm x 297mm
    compress: true,
  });

  const labelW = 65;
  const labelH = 75;
  const cols = 3;
  const rows = 3;
  const marginX = 4; // 4 + 65 + 3.5 + 65 + 3.5 + 65 + 4 = 210mm
  const gapX = 3.5;
  const marginY = 24; // 24 + 75 + 12 + 75 + 12 + 75 + 24 = 297mm
  const gapY = 12;
  const perPage = cols * rows;

  images.forEach((imgData, idx) => {
    const slot = idx % perPage;
    if (idx > 0 && slot === 0) {
      doc.addPage('a4', 'portrait');
    }

    const col = slot % cols;
    const row = Math.floor(slot / cols);
    const x = marginX + col * (labelW + gapX);
    const y = marginY + row * (labelH + gapY);

    doc.addImage(imgData, 'PNG', x, y, labelW, labelH, undefined, 'FAST');

    if (showCutMarks) {
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.18);
      const tick = 2.2;
      const offset = 0.4;

      // Top-left corner crop ticks
      doc.line(x - offset - tick, y, x - offset, y);
      doc.line(x, y - offset - tick, x, y - offset);

      // Top-right corner crop ticks
      doc.line(x + labelW + offset, y, x + labelW + offset + tick, y);
      doc.line(x + labelW, y - offset - tick, x + labelW, y - offset);

      // Bottom-left corner crop ticks
      doc.line(x - offset - tick, y + labelH, x - offset, y + labelH);
      doc.line(x, y + labelH + offset, x, y + labelH + offset + tick);

      // Bottom-right corner crop ticks
      doc.line(x + labelW + offset, y + labelH, x + labelW + offset + tick, y + labelH);
      doc.line(x + labelW, y + labelH + offset, x + labelW, y + labelH + offset + tick);
    }
  });

  doc.save(filename);
}
