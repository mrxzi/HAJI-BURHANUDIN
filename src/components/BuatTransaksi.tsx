"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Search,
  Minus,
  Plus,
  ShoppingCart,
  X,
} from "lucide-react";
import {
  Barang,
  CartItem,
  Kategori,
  KATEGORI_LIST,
  SATUAN_LIST,
  SatuanBarang,
} from "@/lib/types";
import {
  formatRupiah,
  formatUnitSummary,
  getBarangUnitJual,
  getBarangUnitStock,
  getSatuanBadgeClass,
  getSatuanShort,
  getTotalBarangStock,
  isBarangUnitConfigured,
  SATUAN_META,
} from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

interface BuatTransaksiProps {
  products: Barang[];
  cart: CartItem[];
  subtotal: number;
  totalItems: number;
  onSetQuantity: (barang: Barang, satuan: SatuanBarang, jumlah: number) => void;
  onBack: () => void;
  onOpenCart: () => void;
}

export default function BuatTransaksi({
  products,
  cart,
  subtotal,
  totalItems,
  onSetQuantity,
  onBack,
  onOpenCart,
}: BuatTransaksiProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState<Kategori | "Semua">("Semua");
  const [satuanFilter, setSatuanFilter] = useState<SatuanBarang | "Semua">("Semua");

  const getQty = (id: string, satuan: SatuanBarang) =>
    cart.find((c) => c.barang.id === id && c.satuan === satuan)?.jumlah ?? 0;

  const unitCounts = useMemo(() => {
    const counts: Record<SatuanBarang, number> = {
      pcs: 0,
      rentengan: 0,
      pack: 0,
      dus: 0,
    };
    for (const item of products) {
      for (const s of SATUAN_LIST) {
        if (isBarangUnitConfigured(item, s)) counts[s]++;
      }
    }
    return counts;
  }, [products]);

  const filtered = useMemo(() => {
    let list = products;
    if (kategori !== "Semua") {
      list = list.filter((p) => p.kategori === kategori);
    }
    if (satuanFilter !== "Semua") {
      list = list.filter((p) => isBarangUnitConfigured(p, satuanFilter));
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.nama.toLowerCase().includes(q) ||
          p.kategori.toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, search, kategori, satuanFilter]);

  const groupedByCategory = useMemo(() => {
    const groups = new Map<string, Barang[]>();
    for (const item of filtered) {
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
    for (const [k, items] of groups.entries()) {
      ordered.push({ kategori: k, items });
    }
    return ordered;
  }, [filtered]);

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isDark ? "bg-slate-900" : "bg-slate-100"
      }`}
    >
      {/* Header */}
      <header
        className={`sticky top-0 z-20 flex items-center justify-between px-4 py-3.5 shadow-sm ${
          isDark
            ? "bg-slate-800 border-b border-slate-700"
            : "bg-[#2d3a8c] text-white"
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-semibold leading-tight">Buat Transaksi</h1>
            <p className="text-[11px] text-white/70">Pilih satuan & jumlah barang</p>
          </div>
        </div>
        {totalItems > 0 && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/15">
            {formatUnitSummary(cart, true)}
          </span>
        )}
      </header>

      {/* Filter card */}
      <div className="px-4 pt-4 pb-2">
        <div
          className={`rounded-2xl border p-3 space-y-2.5 shadow-sm ${
            isDark
              ? "bg-slate-800 border-slate-700"
              : "bg-white border-slate-200/90"
          }`}
        >
          {/* Search */}
          <div className="relative">
            <Search
              className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${
                isDark ? "text-slate-500" : "text-slate-400"
              }`}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
                onClick={() => setSearch("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Segmented Satuan Tabs (Semua, Pcs, Rentengan, Pack, Dus) */}
          <div
            className={`flex gap-1 p-1 rounded-xl overflow-x-auto scrollbar-none ${
              isDark ? "bg-slate-900/70" : "bg-slate-100/90"
            }`}
          >
            <button
              type="button"
              onClick={() => setSatuanFilter("Semua")}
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
              Semua ({products.length})
            </button>
            {SATUAN_LIST.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSatuanFilter(s)}
                className={`flex-shrink-0 flex-1 min-w-fit px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  satuanFilter === s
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
            ))}
          </div>

          {/* Category dropdown + item count */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <span
              className={`text-xs font-medium ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <strong className={isDark ? "text-white" : "text-slate-800"}>
                {filtered.length}
              </strong>{" "}
              produk tersedia
            </span>
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value as Kategori | "Semua")}
              aria-label="Filter kategori"
              className={`h-9 rounded-xl text-xs font-medium outline-none px-3 pr-7 border cursor-pointer transition-colors ${
                isDark
                  ? "bg-slate-900/60 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <option value="Semua">Semua Kategori</option>
              {KATEGORI_LIST.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Product list grouped by category */}
      <div className="flex-1 overflow-y-auto px-4 pt-2 pb-32">
        {filtered.length === 0 ? (
          <div
            className={`rounded-2xl border p-10 text-center ${
              isDark
                ? "bg-slate-800 border-slate-700"
                : "bg-white border-slate-200"
            }`}
          >
            <p className="text-3xl mb-2">📦</p>
            <p
              className={`text-sm ${
                isDark ? "text-slate-500" : "text-slate-400"
              }`}
            >
              Produk tidak ditemukan
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedByCategory.map(({ kategori: groupKat, items }) => (
              <div key={groupKat} className="space-y-2.5">
                {/* Category header */}
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-[#2d3a8c]" />
                    <h2
                      className={`text-xs font-bold uppercase tracking-wider ${
                        isDark ? "text-slate-300" : "text-slate-700"
                      }`}
                    >
                      {groupKat}
                    </h2>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      isDark
                        ? "bg-slate-800 text-slate-400"
                        : "bg-white text-slate-500 border border-slate-200"
                    }`}
                  >
                    {items.length} item
                  </span>
                </div>

                {/* Product cards */}
                <div className="space-y-2.5">
                  {items.map((item) => {
                    const displayUnits: SatuanBarang[] =
                      satuanFilter !== "Semua"
                        ? [satuanFilter]
                        : (() => {
                            const configured = SATUAN_LIST.filter(
                              (s) =>
                                getBarangUnitStock(item, s) > 0 ||
                                getBarangUnitJual(item, s) > 0
                            );
                            return configured.length > 0 ? configured : ["dus"];
                          })();

                    const habis =
                      satuanFilter !== "Semua"
                        ? getBarangUnitStock(item, satuanFilter) <= 0
                        : getTotalBarangStock(item) <= 0;

                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl border p-3.5 transition-opacity ${
                          isDark
                            ? "bg-slate-800 border-slate-700"
                            : "bg-white border-slate-200/90 shadow-sm"
                        } ${habis ? "opacity-50 grayscale" : ""}`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 ${
                              isDark ? "bg-slate-700" : "bg-slate-100"
                            }`}
                          >
                            {item.gambar ? (
                              <img
                                src={item.gambar}
                                alt={item.nama}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-lg">
                                📦
                              </div>
                            )}
                            {habis && (
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                <span className="text-[8px] font-bold text-white uppercase tracking-wide">
                                  Habis
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-sm font-bold truncate ${
                                isDark ? "text-white" : "text-slate-900"
                              }`}
                            >
                              {item.nama}
                            </p>
                            {item.catatan && (
                              <p
                                className={`text-[11px] truncate ${
                                  isDark ? "text-slate-400" : "text-slate-400"
                                }`}
                              >
                                {item.catatan}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Unit selection rows (Pcs, Rentengan, Pack, Dus) */}
                        <div
                          className={`mt-3 pt-2.5 border-t space-y-2 ${
                            isDark ? "border-slate-700" : "border-slate-100"
                          }`}
                        >
                          {displayUnits.map((satuan) => {
                            const stok = getBarangUnitStock(item, satuan);
                            const hargaJual = getBarangUnitJual(item, satuan);
                            const qtyInCart = getQty(item.id, satuan);
                            const unitHabis = stok <= 0;
                            const unitLabel = SATUAN_META[satuan].label;

                            return (
                              <div
                                key={satuan}
                                className="flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md ${getSatuanBadgeClass(satuan, isDark)}`}
                                    >
                                      {unitLabel}
                                    </span>
                                    <span
                                      className={`text-sm font-bold ${
                                        isDark ? "text-blue-400" : "text-[#2d3a8c]"
                                      }`}
                                    >
                                      {formatRupiah(hargaJual)}
                                    </span>
                                  </div>
                                  {unitHabis ? (
                                    <p className="text-[11px] font-semibold text-red-500 mt-0.5">
                                      Stok {unitLabel} Habis
                                    </p>
                                  ) : (
                                    <p
                                      className={`text-[11px] mt-0.5 ${
                                        isDark ? "text-slate-400" : "text-slate-500"
                                      }`}
                                    >
                                      Stok: {stok} {getSatuanShort(satuan)}
                                    </p>
                                  )}
                                </div>

                                {!unitHabis && (
                                  <div className="flex items-center gap-1.5 flex-shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onSetQuantity(
                                          item,
                                          satuan,
                                          Math.max(0, qtyInCart - 1)
                                        )
                                      }
                                      disabled={qtyInCart <= 0}
                                      className={`w-8 h-8 rounded-xl flex items-center justify-center disabled:opacity-30 transition-all cursor-pointer active:scale-95 ${
                                        isDark
                                          ? "bg-slate-700 text-white hover:bg-slate-600"
                                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                      }`}
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span
                                      className={`w-7 text-center text-sm font-bold tabular-nums ${
                                        isDark ? "text-white" : "text-slate-900"
                                      }`}
                                    >
                                      {qtyInCart}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onSetQuantity(
                                          item,
                                          satuan,
                                          Math.min(stok, qtyInCart + 1)
                                        )
                                      }
                                      disabled={qtyInCart >= stok}
                                      className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#2d3a8c] text-white hover:bg-[#232e70] disabled:opacity-30 transition-all cursor-pointer active:scale-95"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Cart Bar */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-20 px-4 py-3.5 border-t backdrop-blur-md ${
          isDark
            ? "bg-slate-900/95 border-slate-700/70"
            : "bg-white/95 border-slate-200"
        }`}
        style={{ paddingBottom: "calc(0.875rem + env(safe-area-inset-bottom))" }}
      >
        <div className="max-w-3xl mx-auto">
          <button
            type="button"
            onClick={onOpenCart}
            disabled={totalItems === 0}
            className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-bold bg-[#2d3a8c] text-white hover:bg-[#232e70] disabled:opacity-40 transition-all shadow-lg shadow-[#2d3a8c]/25 cursor-pointer active:scale-[0.98]"
          >
            <span className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              <span>Lanjut Checkout</span>
              {totalItems > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs font-semibold">
                  {formatUnitSummary(cart, true)}
                </span>
              )}
            </span>
            <span className="text-base font-extrabold">
              {formatRupiah(subtotal)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
