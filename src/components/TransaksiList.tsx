"use client";

import { Transaksi } from "@/lib/types";
import { formatRupiah, formatUnitSummary, getSatuanBadgeClass, getSatuanLabel } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";
import { Plus, Receipt, Trash2 } from "lucide-react";

interface TransaksiListProps {
  transaksiList: Transaksi[];
  onDelete: (id: string) => void;
  onViewReceipt: (transaksi: Transaksi) => void;
  onAddTransaksi: () => void;
}

export default function TransaksiList({
  transaksiList,
  onDelete,
  onViewReceipt,
  onAddTransaksi,
}: TransaksiListProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onAddTransaksi}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-semibold bg-[#2d3a8c] text-white hover:bg-[#232e70] shadow-sm shadow-[#2d3a8c]/20 transition-all cursor-pointer active:scale-[0.98]"
      >
        <Plus className="w-4 h-4" />
        Tambah Transaksi
      </button>

      {transaksiList.length === 0 ? (
        <div
          className={`rounded-xl border p-12 text-center ${
            isDark
              ? "bg-slate-800 border-slate-700"
              : "bg-white border-slate-200"
          }`}
        >
          <p className="text-3xl mb-2">🧾</p>
          <p
            className={`text-sm ${
              isDark ? "text-slate-500" : "text-slate-400"
            }`}
          >
            Belum ada transaksi
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {transaksiList.map((tx) => (
            <div
              key={tx.id}
              className={`rounded-xl border p-4 transition-colors ${
                isDark
                  ? "bg-slate-800 border-slate-700"
                  : "bg-white border-slate-200 shadow-sm"
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      isDark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {tx.namaCustomer || `Transaksi #${tx.id.slice(0, 8)}`}
                  </p>
                  <p
                    className={`text-xs ${
                      isDark ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    {tx.tanggal} · {tx.waktu} · {formatUnitSummary(tx.items, true)}
                  </p>
                </div>
                <p
                  className={`text-sm font-bold ${
                    isDark ? "text-blue-400" : "text-blue-600"
                  }`}
                >
                  {formatRupiah(tx.total)}
                </p>
              </div>

              <div
                className={`text-xs space-y-1 mb-3 ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {tx.items.slice(0, 3).map((item, idx) => (
                  <p key={idx} className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${getSatuanBadgeClass(
                        item.satuan ?? "dus",
                        isDark
                      )}`}
                    >
                      {getSatuanLabel(item.satuan)}
                    </span>
                    <span>
                      {item.jumlah}× {item.namaBarang}
                    </span>
                  </p>
                ))}
                {tx.items.length > 3 && (
                  <p className="italic">
                    +{tx.items.length - 3} item lainnya
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    tx.metodePembayaran === "tunai"
                      ? isDark
                        ? "bg-green-900/30 text-green-400"
                        : "bg-green-50 text-green-600"
                      : isDark
                        ? "bg-purple-900/30 text-purple-400"
                        : "bg-purple-50 text-purple-600"
                  }`}
                >
                  {tx.metodePembayaran === "tunai"
                    ? "💵 Tunai"
                    : "💳 Non Tunai"}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onViewReceipt(tx)}
                    className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                      isDark
                        ? "bg-slate-700/70 text-slate-300 hover:bg-slate-700"
                        : "bg-slate-100 text-slate-500 hover:bg-[#2d3a8c]/10 hover:text-[#2d3a8c]"
                    }`}
                    title="Lihat Struk"
                  >
                    <Receipt className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(tx.id)}
                    className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                      isDark
                        ? "bg-slate-700/70 text-slate-400 hover:bg-red-900/40 hover:text-red-400"
                        : "bg-red-50 text-red-500 hover:bg-red-100"
                    }`}
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
