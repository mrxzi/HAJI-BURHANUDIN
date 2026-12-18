"use client";

import { formatRupiah } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  compactValue?: boolean;
}

function StatCard({ title, value, icon, compactValue = false }: StatCardProps) {
  return (
    <div className="relative rounded-2xl p-4 sm:p-5 overflow-hidden bg-[#2d3a8c] shadow-md shadow-[#2d3a8c]/15">
      {/* Decorative circles */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
      <div className="absolute -bottom-4 -right-2 w-16 h-16 rounded-full bg-white/5" />

      <div className="relative z-10 flex items-center gap-3">
        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center bg-white/15 border border-white/10 shadow-sm flex-shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest text-white/70">
            {title}
          </p>
          <p
            className={`${
              compactValue ? "text-sm sm:text-base leading-snug" : "text-lg sm:text-xl truncate"
            } font-extrabold text-white drop-shadow-sm`}
          >
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

interface StatCardsProps {
  totalNilai: number;
  totalJenis: number;
  totalQty: number;
  totalQtyPcs: number;
  totalQtyPack: number;
  totalQtyRentengan: number;
}

export default function StatCards({
  totalNilai,
  totalJenis,
  totalQty,
  totalQtyPcs,
  totalQtyPack,
  totalQtyRentengan,
}: StatCardsProps) {
  const parts: string[] = [];
  if (totalQtyPcs > 0) parts.push(`${totalQtyPcs.toLocaleString("id-ID")} pcs`);
  if (totalQtyRentengan > 0) parts.push(`${totalQtyRentengan.toLocaleString("id-ID")} rtg`);
  if (totalQtyPack > 0) parts.push(`${totalQtyPack.toLocaleString("id-ID")} pack`);
  if (totalQty > 0 || parts.length === 0) parts.push(`${totalQty.toLocaleString("id-ID")} dus`);
  const stokLabel = parts.join(" · ");

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      <div className="col-span-2 lg:col-span-1">
        <StatCard
          title="Total Uang"
          value={formatRupiah(totalNilai)}
          icon={
            <span className="text-[11px] font-black text-white tracking-tight leading-none">IDR</span>
          }
        />
      </div>
      <StatCard
        title="Jenis Barang"
        value={totalJenis.toLocaleString("id-ID")}
        icon={
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m7.5 4.27 9 5.15M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
          </svg>
        }
      />
      <StatCard
        title="Total Stok"
        value={stokLabel}
        compactValue={parts.length > 1}
        icon={
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 16h6M16 10h6M16 4h6M4 6l4 4 4-4M4 14l4 4 4-4" />
          </svg>
        }
      />
    </div>
  );
}
