"use client";

import { useState } from "react";
import { ArrowLeft, ChevronDown, ChevronUp, Minus, Plus, Trash2 } from "lucide-react";
import { CartItem, SatuanBarang } from "@/lib/types";
import {
  formatRupiah,
  formatNumber,
  formatUnitSummary,
  getBarangUnitJual,
  getBarangUnitStock,
  getSatuanBadgeClass,
  getSatuanShort,
} from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

interface CheckoutProps {
  cart: CartItem[];
  subtotal: number;
  totalItems: number;
  onUpdateQuantity: (barangId: string, satuan: SatuanBarang, jumlah: number) => void;
  onRemoveFromCart: (barangId: string, satuan: SatuanBarang) => void;
  onBack: () => void;
  onProceedPayment: () => void;
}

export default function Checkout({
  cart,
  subtotal,
  totalItems,
  onUpdateQuantity,
  onRemoveFromCart,
  onBack,
  onProceedPayment,
}: CheckoutProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [produkOpen, setProdukOpen] = useState(true);
  const [rincianOpen, setRincianOpen] = useState(true);

  const total = subtotal;

  return (
    <div className={`min-h-screen flex flex-col ${isDark ? "bg-slate-900" : "bg-slate-100"}`}>
      {/* Header */}
      <header className={`sticky top-0 z-10 flex items-center gap-3 px-4 py-3.5 shadow-sm ${isDark ? "bg-slate-800 border-b border-slate-700" : "bg-[#2d3a8c] text-white"}`}>
        <button
          type="button"
          onClick={onBack}
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base font-semibold leading-tight">Checkout Transaksi</h1>
          <p className="text-[11px] text-white/70">Periksa barang sebelum pembayaran</p>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-36 max-w-3xl w-full mx-auto">
        {/* Produk Terpilih */}
        <div className={`rounded-2xl border overflow-hidden shadow-sm ${isDark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200/90"}`}>
          <button
            type="button"
            onClick={() => setProdukOpen(!produkOpen)}
            className={`w-full flex items-center justify-between px-4 py-3.5 cursor-pointer ${isDark ? "text-white" : "text-slate-900"}`}
          >
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">Produk Terpilih</span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#2d3a8c]/10 text-[#2d3a8c]">
                {cart.length} item
              </span>
            </div>
            {produkOpen ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
          </button>

          {produkOpen && (
            <div className={`px-4 pb-4 space-y-3 border-t pt-3 ${isDark ? "border-slate-700" : "border-slate-100"}`}>
              {cart.map((item) => {
                const jual = getBarangUnitJual(item.barang, item.satuan);
                const maxStock = getBarangUnitStock(item.barang, item.satuan);
                const unitShort = getSatuanShort(item.satuan);
                return (
                  <div key={`${item.barang.id}-${item.satuan}`} className="flex items-center gap-3">
                    {/* Product image */}
                    <div className={`w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 ${isDark ? "bg-slate-700" : "bg-slate-100"}`}>
                      {item.barang.gambar ? (
                        <img src={item.barang.gambar} alt={item.barang.nama} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg">📦</div>
                      )}
                    </div>

                    {/* Product info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className={`text-sm font-semibold truncate ${isDark ? "text-white" : "text-slate-900"}`}>
                          {item.barang.nama}
                        </p>
                        <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-md flex-shrink-0 ${getSatuanBadgeClass(item.satuan, isDark)}`}>
                          {item.satuan}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.barang.id, item.satuan, item.jumlah - 1)}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer active:scale-95 ${isDark ? "bg-slate-700 text-white hover:bg-slate-600" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className={`text-xs font-medium min-w-[68px] text-center ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                          {item.jumlah} {unitShort} × {formatNumber(jual)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.barang.id, item.satuan, item.jumlah + 1)}
                          disabled={item.jumlah >= maxStock}
                          className="w-7 h-7 rounded-lg flex items-center justify-center bg-[#2d3a8c] text-white hover:bg-[#232e70] disabled:opacity-30 transition-all cursor-pointer active:scale-95"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveFromCart(item.barang.id, item.satuan)}
                          aria-label="Hapus item"
                          className="w-7 h-7 rounded-lg flex items-center justify-center bg-red-50 text-red-500 hover:bg-red-100 ml-1 transition-all cursor-pointer active:scale-95"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Price */}
                    <span className={`text-sm font-bold flex-shrink-0 ${isDark ? "text-blue-400" : "text-[#2d3a8c]"}`}>
                      {formatRupiah(item.jumlah * jual)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Rincian Transaksi */}
        <div className={`rounded-2xl border overflow-hidden shadow-sm ${isDark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200/90"}`}>
          <button
            type="button"
            onClick={() => setRincianOpen(!rincianOpen)}
            className={`w-full flex items-center justify-between px-4 py-3.5 cursor-pointer ${isDark ? "text-white" : "text-slate-900"}`}
          >
            <span className="font-semibold text-sm">Rincian Transaksi</span>
            {rincianOpen ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
          </button>

          {rincianOpen && (
            <div className={`px-4 pb-4 pt-3 border-t space-y-2 ${isDark ? "border-slate-700" : "border-slate-100"}`}>
              <div className="flex justify-between text-sm">
                <span className={isDark ? "text-slate-400" : "text-slate-500"}>Jumlah Barang</span>
                <span className={isDark ? "text-slate-300" : "text-slate-700"}>
                  {totalItems > 0 ? formatUnitSummary(cart) : "0 dus"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className={isDark ? "text-slate-400" : "text-slate-500"}>Sub Total</span>
                <span className={isDark ? "text-slate-300" : "text-slate-700"}>{formatRupiah(subtotal)}</span>
              </div>
              <div className={`flex justify-between text-sm pt-2 border-t ${isDark ? "border-slate-700" : "border-slate-200"}`}>
                <span className={`font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>Total</span>
                <span className={`font-bold ${isDark ? "text-blue-400" : "text-[#2d3a8c]"}`}>{formatRupiah(total)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div
        className={`fixed bottom-0 left-0 right-0 border-t px-4 py-4 backdrop-blur-md ${
          isDark ? "bg-slate-900/95 border-slate-700/70" : "bg-white/95 border-slate-200"
        }`}
        style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
      >
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className={`text-xs ${isDark ? "text-slate-500" : "text-slate-400"}`}>Grand Total</p>
              <p className={`text-sm font-semibold ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                {totalItems > 0 ? formatUnitSummary(cart) : "0 dus"}
              </p>
            </div>
            <p className={`text-2xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
              {formatRupiah(total)}
            </p>
          </div>
          <button
            type="button"
            onClick={onProceedPayment}
            disabled={cart.length === 0}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-bold bg-[#2d3a8c] text-white hover:bg-[#232e70] disabled:opacity-40 transition-all shadow-lg shadow-[#2d3a8c]/25 cursor-pointer active:scale-[0.98]"
          >
            Pilih Pembayaran
            <span className="text-lg">›</span>
          </button>
        </div>
      </div>
    </div>
  );
}
