import React, { useRef } from 'react';
import { ImagePlus, Trash2, Check } from 'lucide-react';
import {
  JUARA_OPTIONS,
  type JuaraLevel,
  type LabelData,
  type TemplateId,
} from '../types/label';
import { LABEL_TEMPLATES } from '../lib/templates';

interface SidebarEditorProps {
  data: LabelData;
  templateId: TemplateId;
  onChangeData: (updater: (prev: LabelData) => LabelData) => void;
  onSelectTemplate: (id: TemplateId) => void;
}

export const SidebarEditor: React.FC<SidebarEditorProps> = ({
  data,
  templateId,
  onChangeData,
  onSelectTemplate,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const resultUrl = reader.result;
        onChangeData((prev) => ({ ...prev, logoDataUrl: resultUrl }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveLogo = () => {
    onChangeData((prev) => ({ ...prev, logoDataUrl: null }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <aside className="w-full lg:w-[410px] xl:w-[430px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#D6E5DB] flex flex-col">
      <div className="p-5 sm:p-6 space-y-7">
        {/* Section 1: Form Input Data */}
        <section aria-labelledby="heading-input-data" className="space-y-4">
          <div className="border-b border-[#E6EFE9] pb-2.5">
            <h2
              id="heading-input-data"
              className="text-base font-bold text-[#0D3822] tracking-tight"
            >
              Data Label Penghargaan
            </h2>
            <p className="text-xs text-[#4C6858] mt-0.5">
              Perubahan langsung tampil pada pratinjau di sebelah kanan.
            </p>
          </div>

          <div className="space-y-3.5">
            {/* 1. Nama Sekolah */}
            <div>
              <label
                htmlFor="input-nama-sekolah"
                className="block text-xs font-semibold text-[#16422B] mb-1.5"
              >
                1. Nama Sekolah / Instansi
              </label>
              <input
                id="input-nama-sekolah"
                type="text"
                value={data.namaSekolah}
                onChange={(e) =>
                  onChangeData((prev) => ({ ...prev, namaSekolah: e.target.value }))
                }
                placeholder="Contoh: SD NEGERI 1 MOLINOW"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFDFB] border border-[#C8DCD0] rounded-lg text-[#0F2419] placeholder:text-[#88A193] focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700 transition-colors"
              />
            </div>

            {/* 2. Judul Lomba */}
            <div>
              <label
                htmlFor="input-judul-lomba"
                className="block text-xs font-semibold text-[#16422B] mb-1.5"
              >
                2. Judul Lomba / Kegiatan
              </label>
              <input
                id="input-judul-lomba"
                type="text"
                value={data.judulLomba}
                onChange={(e) =>
                  onChangeData((prev) => ({ ...prev, judulLomba: e.target.value }))
                }
                placeholder="Contoh: LOMBA GERAK JALAN"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFDFB] border border-[#C8DCD0] rounded-lg text-[#0F2419] placeholder:text-[#88A193] focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700 transition-colors"
              />
            </div>

            {/* 3. Tingkat Juara & 5. Tahun Kegiatan */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="select-tingkat-juara"
                  className="block text-xs font-semibold text-[#16422B] mb-1.5"
                >
                  3. Tingkat Juara
                </label>
                <select
                  id="select-tingkat-juara"
                  value={data.tingkatJuara}
                  onChange={(e) =>
                    onChangeData((prev) => ({
                      ...prev,
                      tingkatJuara: e.target.value as JuaraLevel,
                    }))
                  }
                  className="w-full px-3 py-2.5 text-sm font-medium bg-[#FAFDFB] border border-[#C8DCD0] rounded-lg text-[#0F2419] focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700 transition-colors cursor-pointer"
                >
                  {JUARA_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="input-tahun"
                  className="block text-xs font-semibold text-[#16422B] mb-1.5"
                >
                  4. Tahun
                </label>
                <input
                  id="input-tahun"
                  type="text"
                  maxLength={14}
                  value={data.tahun}
                  onChange={(e) =>
                    onChangeData((prev) => ({ ...prev, tahun: e.target.value }))
                  }
                  placeholder="2026"
                  className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-[#FAFDFB] border border-[#C8DCD0] rounded-lg text-[#0F2419] placeholder:text-[#88A193] focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700 transition-colors"
                />
              </div>
            </div>

            {/* 4. Keterangan Tambahan */}
            <div>
              <label
                htmlFor="input-keterangan"
                className="block text-xs font-semibold text-[#16422B] mb-1.5"
              >
                5. Keterangan Tambahan{' '}
                <span className="font-normal text-[#5F7B6C]">(Opsional)</span>
              </label>
              <input
                id="input-keterangan"
                type="text"
                value={data.keterangan}
                onChange={(e) =>
                  onChangeData((prev) => ({ ...prev, keterangan: e.target.value }))
                }
                placeholder="Mis. Tingkat Kecamatan / Kategori Putra"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFDFB] border border-[#C8DCD0] rounded-lg text-[#0F2419] placeholder:text-[#88A193] focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700 transition-colors"
              />
            </div>

            {/* 6. Logo Sekolah */}
            <div>
              <span className="block text-xs font-semibold text-[#16422B] mb-1.5">
                6. Logo Sekolah{' '}
                <span className="font-normal text-[#5F7B6C]">(PNG / JPG, Opsional)</span>
              </span>
              <input
                ref={fileInputRef}
                id="input-logo-sekolah"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="sr-only"
              />

              {data.logoDataUrl ? (
                <div className="flex items-center justify-between gap-3 p-2.5 bg-[#F4FAF6] border border-[#C8DCD0] rounded-lg">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={data.logoDataUrl}
                      alt="Logo sekolah yang diunggah"
                      className="w-11 h-11 rounded-full object-contain bg-white border border-[#D4AF37] p-0.5 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F2419] truncate">
                        Logo terpasang
                      </p>
                      <p className="text-[11px] text-[#537060]">
                        Tampil otomatis di bagian atas label
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1.5 text-xs font-medium text-[#0E5A36] bg-white border border-[#C8DCD0] rounded-md hover:bg-[#ECF6F0] transition-colors whitespace-nowrap"
                    >
                      Ganti
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      aria-label="Hapus logo sekolah"
                      className="p-1.5 text-red-700 bg-white border border-red-200 rounded-md hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2.5 px-4 py-3 text-xs font-semibold text-[#0E5A36] bg-[#F5FBF7] border border-dashed border-[#8DBCA0] rounded-lg hover:bg-[#EAF6EE] hover:border-[#0E5A36] transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">Unggah Logo Sekolah (PNG / JPG)</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: Template Selector */}
        <section aria-labelledby="heading-templates" className="space-y-3.5">
          <div className="border-b border-[#E6EFE9] pb-2.5">
            <h2
              id="heading-templates"
              className="text-base font-bold text-[#0D3822] tracking-tight"
            >
              Pilihan Template Desain
            </h2>
            <p className="text-xs text-[#4C6858] mt-0.5">
              Ganti gaya tanpa menghapus data yang sudah diketik.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {LABEL_TEMPLATES.map((tpl) => {
              const active = tpl.id === templateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onSelectTemplate(tpl.id)}
                  className={`w-full text-left flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#EEF8F2] border-[#0E5A36] ring-1 ring-[#0E5A36]'
                      : 'bg-white border-[#D6E5DB] hover:bg-[#F7FCF9] hover:border-[#9EC3AC]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Swatch tri-tone */}
                    <div
                      className="w-9 h-10 rounded border border-black/15 shrink-0 relative overflow-hidden flex flex-col"
                      style={{ backgroundColor: tpl.swatchPrimary }}
                    >
                      <div
                        className="h-2 w-full"
                        style={{ backgroundColor: tpl.swatchSecondary }}
                      />
                      <div className="flex-1 flex items-center justify-center">
                        <span
                          className="w-3 h-3 rounded-full border"
                          style={{
                            backgroundColor: tpl.swatchAccent,
                            borderColor: tpl.swatchSecondary,
                          }}
                        />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F2419] truncate">
                        {tpl.name}
                      </p>
                      <p className="text-xs text-[#4F6B5B] truncate">{tpl.subtitle}</p>
                    </div>
                  </div>

                  {active && (
                    <span className="w-5 h-5 rounded-full bg-[#0E5A36] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
};
