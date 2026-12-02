import React from 'react';
import type { LabelData, TemplateId } from '../types/label';
import { LABEL_TEMPLATES } from '../lib/templates';
import { LabelSvg } from './LabelSvg';

export interface ActivePrintJob {
  kind: 'single-65x75' | 'all-65x75' | 'a4-grid';
  items: Array<{ data: LabelData; templateId: TemplateId }>;
  showCutMarks: boolean;
}

interface PrintSheetProps {
  job: ActivePrintJob | null;
}

export const PrintSheet: React.FC<PrintSheetProps> = ({ job }) => {
  if (!job) return null;

  if (job.kind === 'single-65x75' || job.kind === 'all-65x75') {
    return (
      <div className="print-only-root" aria-hidden="true">
        {job.items.map((item, idx) => (
          <div key={idx} className="print-page-label">
            <LabelSvg data={item.data} templateId={item.templateId} className="w-full h-full block" />
          </div>
        ))}
      </div>
    );
  }

  // A4 3x3 Grid chunks (9 labels per page)
  const pages: Array<Array<{ data: LabelData; templateId: TemplateId }>> = [];
  for (let i = 0; i < job.items.length; i += 9) {
    pages.push(job.items.slice(i, i + 9));
  }

  return (
    <div className="print-only-root" aria-hidden="true">
      {pages.map((pageItems, pIdx) => (
        <div
          key={pIdx}
          className="print-page-a4"
          style={{
            padding: '24mm 4mm',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 65mm)',
            gridTemplateRows: 'repeat(3, 75mm)',
            columnGap: '3.5mm',
            rowGap: '12mm',
            boxSizing: 'border-box',
          }}
        >
          {pageItems.map((item, idx) => (
            <div
              key={idx}
              style={{
                width: '65mm',
                height: '75mm',
                position: 'relative',
              }}
            >
              <LabelSvg
                data={item.data}
                templateId={item.templateId}
                className="w-full h-full block"
              />

              {job.showCutMarks && (
                <>
                  {/* External crop mark lines outside 65x75mm label */}
                  <span
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: '-2.6mm',
                      width: '2.2mm',
                      height: '0.2mm',
                      backgroundColor: '#94A3B8',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '-2.6mm',
                      left: 0,
                      width: '0.2mm',
                      height: '2.2mm',
                      backgroundColor: '#94A3B8',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: 0,
                      right: '-2.6mm',
                      width: '2.2mm',
                      height: '0.2mm',
                      backgroundColor: '#94A3B8',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '-2.6mm',
                      right: 0,
                      width: '0.2mm',
                      height: '2.2mm',
                      backgroundColor: '#94A3B8',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: '-2.6mm',
                      width: '2.2mm',
                      height: '0.2mm',
                      backgroundColor: '#94A3B8',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '-2.6mm',
                      left: 0,
                      width: '0.2mm',
                      height: '2.2mm',
                      backgroundColor: '#94A3B8',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      right: '-2.6mm',
                      width: '2.2mm',
                      height: '0.2mm',
                      backgroundColor: '#94A3B8',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '-2.6mm',
                      right: 0,
                      width: '0.2mm',
                      height: '2.2mm',
                      backgroundColor: '#94A3B8',
                    }}
                  />
                </>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export function buildAllTemplateItems(
  data: LabelData
): Array<{ data: LabelData; templateId: TemplateId }> {
  return LABEL_TEMPLATES.map((t) => ({ data, templateId: t.id }));
}
