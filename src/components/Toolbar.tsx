"use client";

import { useMemo } from "react";
import { Search, Plus, Download, RotateCcw, X } from "lucide-react";
import {
  Barang,
  Kategori,
  KATEGORI_LIST,
  SATUAN_LIST,
  SatuanBarang,
  SortOption,
} from "@/lib/types";
import { isBarangUnitConfigured, SATUAN_META } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

interface ToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  kategoriFilter: Kategori | "Semua";
  onKategoriChange: (v: Kategori | "Semua") => void;
  satuanFilter: SatuanBarang | "Semua";
  onSatuanChange: (v: SatuanBarang | "Semua") => void;
  sortOption: SortOption;
  onSortChange: (v: SortOption) => void;
  onAdd: () => void;
  onExport: () => void;
  onReset: () => void;
  totalItems: number;
  allProducts: Barang[];
}

export default function Toolbar({
  search,
  onSearchChange,
  kategoriFilter,
  onKategoriChange,
  satuanFilter,
  onSatuanChange,
  sortOption,
  onSortChange,
  onAdd,
  onExport,
  onReset,
  totalItems,
  allProducts,
}: ToolbarProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const unitCounts = useMemo(() => {
    const counts: Record<SatuanBarang, number> = {
      pcs: 0,
      rentengan: 0,
      pack: 0,
      dus: 0,
    };
    for (const item of allProducts) {
      for (const s of SATUAN_LIST) {
        if (isBarangUnitConfigured(item, s)) counts[s]++;
      }
    }
    return counts;
  }, [allProducts]);

  const hasActiveFilter =
    search.trim() !== "" ||
    kategoriFilter !== "Semua" ||
    satuanFilter !== "Semua";

  const selectBase = `h-9 rounded-xl text-xs font-medium outline-none transition-colors px-3 pr-7 cursor-pointer border ${
    isDark
      ? "bg-slate-900/60 border-slate-700 text-slate-200 focus:border-[#2d3a8c]"
      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 focus:border-[#2d3a8c]"
  }`;

  const btnAction = `h-9 inline-flex items-center gap-1.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer active:scale-[0.97] border ${
    isDark
      ? "bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-700"
      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
  }`;

  return (
    <div
      className={`rounded-2xl border p-3.5 sm:p-4 space-y-3 shadow-sm ${
        isDark
          ? "bg-slate-800 border-slate-700"
          : "bg-white border-slate-200/90"
      }`}
    >
      {/* Search + Primary Add button */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${
              isDark ? "text-slate-500" : "text-slate-400"
            }`}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama barang atau kategori..."
            className={`w-full h-10 pl-10 pr-9 rounded-xl text-sm outline-none border transition-colors ${
              isDark
                ? "bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500"
                : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#2d3a8c]"
            }`}
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="h-10 inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 rounded-xl text-sm font-semibold bg-[#2d3a8c] text-white hover:bg-[#232e70] shadow-sm shadow-[#2d3a8c]/20 transition-all cursor-pointer active:scale-[0.97]"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Satuan segmented tabs */}
      <div
        className={`flex gap-1 p-1 rounded-xl overflow-x-auto scrollbar-none ${
          isDark ? "bg-slate-900/70" : "bg-slate-100/90"
        }`}
      >
        <button
          type="button"
          onClick={() => onSatuanChange("Semua")}
          className={`flex-shrink-0 flex-1 min-w-fit px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            satuanFilter === "Semua"
              ? isDark
                ? "bg-slate-700 text-white shadow-sm"
                : "bg-white text-[#2d3a8c] shadow-sm"
              : isDark
                ? "text-slate-400 hover:text-slate-200"
                : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Semua ({allProducts.length})
        </button>
        {SATUAN_LIST.map((s) => {
          const active = satuanFilter === s;
          return (
            <button
              key={s}
              type="button"
              onClick={() => onSatuanChange(s)}
              className={`flex-shrink-0 flex-1 min-w-fit px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? isDark
                    ? "bg-slate-700 text-white shadow-sm"
                    : "bg-white text-[#2d3a8c] shadow-sm"
                  : isDark
                    ? "text-slate-400 hover:text-slate-200"
                    : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {SATUAN_META[s].label} ({unitCounts[s]})
            </button>
          );
        })}
      </div>

      {/* Controls & Info footer */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 pt-2 border-t ${
          isDark ? "border-slate-700/80" : "border-slate-100"
        }`}
      >
        <div className="flex items-center gap-2 text-xs">
          <span className={isDark ? "text-slate-400" : "text-slate-500"}>
            <strong className={isDark ? "text-white" : "text-slate-800"}>
              {totalItems}
            </strong>{" "}
            barang
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                onKategoriChange("Semua");
                onSatuanChange("Semua");
              }}
              className="text-[#2d3a8c] hover:underline font-medium cursor-pointer"
            >
              Reset filter
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={kategoriFilter}
            onChange={(e) =>
              onKategoriChange(e.target.value as Kategori | "Semua")
            }
            aria-label="Pilih kategori"
            className={selectBase}
          >
            <option value="Semua">Semua Kategori</option>
            {KATEGORI_LIST.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>

          <select
            value={sortOption}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Urutkan barang"
            className={selectBase}
          >
            <option value="subtotal-desc">Subtotal ↓</option>
            <option value="subtotal-asc">Subtotal ↑</option>
            <option value="nama-asc">Nama A–Z</option>
            <option value="nama-desc">Nama Z–A</option>
            <option value="qty-desc">Stok Terbanyak</option>
          </select>

          <button
            type="button"
            onClick={onExport}
            className={btnAction}
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className={`${btnAction} hover:border-red-200 hover:text-red-600 hover:bg-red-50/70`}
            title="Reset Data"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
