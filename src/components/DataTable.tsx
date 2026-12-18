"use client";

import { useMemo, useState } from "react";
import { Edit3, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import {
  Barang,
  KATEGORI_LIST,
  SATUAN_LIST,
  SatuanBarang,
} from "@/lib/types";
import {
  formatRupiah,
  getBarangUnitBeli,
  getBarangUnitJual,
  getBarangUnitStock,
  getSatuanBadgeClass,
  getSubtotal,
  getTotalBarangStock,
  isBarangUnitConfigured,
  SATUAN_META,
} from "@/lib/utils";

function getDisplayUnits(
  item: Barang,
  satuanFilter: SatuanBarang | "Semua"
): SatuanBarang[] {
  if (satuanFilter !== "Semua") return [satuanFilter];
  const configured = SATUAN_LIST.filter((s) => isBarangUnitConfigured(item, s));
  return configured.length > 0 ? configured : ["dus"];
}

interface DataTableProps {
  data: Barang[];
  satuanFilter?: SatuanBarang | "Semua";
  onEdit: (item: Barang) => void;
  onDelete: (id: string) => void;
}

export default function DataTable({
  data,
  satuanFilter = "Semua",
  onEdit,
  onDelete,
}: DataTableProps) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const groupedByCategory = useMemo(() => {
    const groups = new Map<string, Barang[]>();
    for (const item of data) {
      const list = groups.get(item.kategori) ?? [];
      list.push(item);
      groups.set(item.kategori, list);
    }

    const ordered: { kategori: string; items: Barang[] }[] = [];
    for (const k of KATEGORI_LIST) {
      const items = groups.get(k);
      if (items && items.length > 0) {
        ordered.push({ kategori: k, items });
        groups.delete(k);
      }
    }
    for (const [kategori, items] of groups.entries()) {
      ordered.push({ kategori, items });
    }
    return ordered;
  }, [data]);

  const toggleCategory = (kategori: string) => {
    setCollapsed((prev) => ({ ...prev, [kategori]: !prev[kategori] }));
  };

  if (data.length === 0) {
    return (
      <div className="rounded-xl border p-12 text-center bg-white border-slate-200">
        <p className="text-3xl mb-2">📦</p>
        <p className="text-sm text-slate-400">Tidak ada data ditemukan</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {groupedByCategory.map(({ kategori, items }) => {
        const isCollapsed = !!collapsed[kategori];

        return (
          <div
            key={kategori}
            className="rounded-2xl border overflow-hidden bg-white border-slate-200/90 shadow-sm"
          >
            {/* Category Section Header */}
            <button
              type="button"
              onClick={() => toggleCategory(kategori)}
              className="w-full flex items-center justify-between px-4 py-3 bg-slate-50/80 border-b border-slate-200/80 hover:bg-slate-100/70 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-block w-1.5 h-4 rounded-full bg-[#2d3a8c] flex-shrink-0" />
                <h3 className="text-sm font-bold text-slate-800 truncate">
                  {kategori}
                </h3>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#2d3a8c]/10 text-[#2d3a8c] flex-shrink-0">
                  {items.length} barang
                </span>
              </div>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center bg-white border border-slate-200/80 text-slate-500 flex-shrink-0">
                {isCollapsed ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronUp className="w-4 h-4" />
                )}
              </span>
            </button>

            {!isCollapsed && (
              <>
                {/* ── Desktop table ── */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[11px] font-medium uppercase tracking-wider bg-slate-50/50 text-slate-400 border-b border-slate-200">
                        <th className="py-2.5 px-4 text-left w-10">No</th>
                        <th className="py-2.5 px-4 text-left">Produk</th>
                        <th className="py-2.5 px-4 text-left">Satuan</th>
                        <th className="py-2.5 px-4 text-right">Stok</th>
                        <th className="py-2.5 px-4 text-right">Harga Beli</th>
                        <th className="py-2.5 px-4 text-right">Harga Jual</th>
                        <th className="py-2.5 px-4 text-right">Subtotal</th>
                        <th className="py-2.5 px-4 text-center w-24">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, index) => {
                        const displayUnits = getDisplayUnits(item, satuanFilter);
                        const habis =
                          satuanFilter !== "Semua"
                            ? getBarangUnitStock(item, satuanFilter) <= 0
                            : getTotalBarangStock(item) <= 0;

                        return (
                          <tr
                            key={item.id}
                            className={`transition-colors border-b border-slate-100 last:border-b-0 hover:bg-slate-50 ${habis ? "opacity-40 grayscale" : ""}`}
                          >
                            <td className="py-3 px-4 text-slate-400">
                              {index + 1}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100">
                                  {item.gambar ? (
                                    <img
                                      src={item.gambar}
                                      alt={item.nama}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xs">
                                      📦
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <span className="font-medium text-slate-900">
                                    {item.nama}
                                  </span>
                                  {habis && (
                                    <p className="text-[10px] text-red-500 font-semibold">
                                      Stok Habis
                                    </p>
                                  )}
                                  {item.catatan && !habis && (
                                    <p className="text-[10px] truncate max-w-[140px] text-slate-400">
                                      {item.catatan}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex flex-wrap gap-1">
                                {displayUnits.map((s) => (
                                  <span
                                    key={s}
                                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${getSatuanBadgeClass(s, false)}`}
                                  >
                                    {SATUAN_META[s].label}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right font-medium text-slate-700">
                              {displayUnits.map((s) => (
                                <div
                                  key={s}
                                  className={s !== displayUnits[0] ? "text-xs" : ""}
                                >
                                  {getBarangUnitStock(item, s)}{" "}
                                  {SATUAN_META[s].short}
                                </div>
                              ))}
                            </td>
                            <td className="py-3 px-4 text-right text-slate-500">
                              {displayUnits.map((s) => (
                                <div
                                  key={s}
                                  className={s !== displayUnits[0] ? "text-xs" : ""}
                                >
                                  {formatRupiah(getBarangUnitBeli(item, s))}{" "}
                                  <span className="text-[10px] text-slate-400">
                                    /{SATUAN_META[s].short}
                                  </span>
                                </div>
                              ))}
                            </td>
                            <td className="py-3 px-4 text-right text-green-600">
                              {displayUnits.map((s) => (
                                <div
                                  key={s}
                                  className={s !== displayUnits[0] ? "text-xs" : ""}
                                >
                                  {formatRupiah(getBarangUnitJual(item, s))}{" "}
                                  <span className="text-[10px] text-slate-400">
                                    /{SATUAN_META[s].short}
                                  </span>
                                </div>
                              ))}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <span className="font-semibold text-blue-600">
                                {formatRupiah(getSubtotal(item))}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onEdit(item)}
                                  title="Edit barang"
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-slate-100/80 text-slate-500 hover:bg-[#2d3a8c]/10 hover:text-[#2d3a8c] transition-all cursor-pointer active:scale-95"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDelete(item.id)}
                                  title="Hapus barang"
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-slate-100/80 text-slate-500 hover:bg-red-50 hover:text-red-500 transition-all cursor-pointer active:scale-95"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* ── Mobile cards ── */}
                <div className="md:hidden divide-y divide-slate-100">
                  {items.map((item) => {
                    const displayUnits = getDisplayUnits(item, satuanFilter);
                    const habis =
                      satuanFilter !== "Semua"
                        ? getBarangUnitStock(item, satuanFilter) <= 0
                        : getTotalBarangStock(item) <= 0;

                    return (
                      <div
                        key={item.id}
                        className={`px-4 py-4 transition-opacity ${habis ? "opacity-40 grayscale" : ""}`}
                      >
                        {/* Row 1: Image + Name + Unit Badges + Actions */}
                        <div className="flex items-center gap-3 mb-3">
                          <div className="relative w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 bg-slate-100">
                            {item.gambar ? (
                              <img
                                src={item.gambar}
                                alt={item.nama}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-2xl">
                                📦
                              </div>
                            )}
                            {habis && (
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                <span className="text-[8px] font-bold text-white uppercase tracking-wide">
                                  Habis
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {item.nama}
                            </p>
                            {item.catatan && (
                              <p className="text-xs text-slate-400 truncate mt-0.5">
                                {item.catatan}
                              </p>
                            )}
                            <div className="flex flex-wrap gap-1 mt-1">
                              {displayUnits.map((s) => (
                                <span
                                  key={s}
                                  className={`inline-block text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${getSatuanBadgeClass(s, false)}`}
                                >
                                  {SATUAN_META[s].label}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => onEdit(item)}
                              title="Edit barang"
                              className="w-9 h-9 rounded-xl inline-flex items-center justify-center bg-slate-100 text-slate-600 hover:bg-[#2d3a8c]/10 hover:text-[#2d3a8c] active:scale-95 transition-all cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(item.id)}
                              title="Hapus barang"
                              className="w-9 h-9 rounded-xl inline-flex items-center justify-center bg-red-50 text-red-500 hover:bg-red-100 active:scale-95 transition-all cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Row 2: Stok Pcs, Rentengan, Pack, Dus */}
                        <div
                          className={`grid gap-2 rounded-2xl py-3 px-3 bg-[#2d3a8c] ${
                            displayUnits.length === 1
                              ? "grid-cols-1"
                              : displayUnits.length === 2
                                ? "grid-cols-2"
                                : displayUnits.length === 3
                                  ? "grid-cols-3"
                                  : "grid-cols-2 sm:grid-cols-4"
                          } ${habis ? "opacity-60" : ""}`}
                        >
                          {displayUnits.map((s) => (
                            <div
                              key={s}
                              className="text-center rounded-xl bg-white/10 py-2 px-1"
                            >
                              <p className="text-xl font-extrabold text-white tabular-nums leading-none">
                                {getBarangUnitStock(item, s)}
                              </p>
                              <p className="text-[9px] text-white/70 mt-1 uppercase font-semibold">
                                {SATUAN_META[s].label}
                              </p>
                              <p className="text-[10px] text-white/90 mt-0.5">
                                {formatRupiah(getBarangUnitJual(item, s))}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
