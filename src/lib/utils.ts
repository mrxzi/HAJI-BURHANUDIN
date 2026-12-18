import { Barang, SATUAN_LIST, SatuanBarang } from "./types";

/**
 * Format number as Indonesian Rupiah currency
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format number with dots (e.g. 70.000)
 */
export function formatNumber(amount: number): string {
  return new Intl.NumberFormat("id-ID").format(amount);
}

export const SATUAN_META: Record<
  SatuanBarang,
  {
    label: string;
    short: string;
    qtyKey: "qty" | "qtyPcs" | "qtyPack" | "qtyRentengan";
    beliKey: "hargaSatuan" | "hargaSatuanPcs" | "hargaSatuanPack" | "hargaSatuanRentengan";
    jualKey: "hargaJual" | "hargaJualPcs" | "hargaJualPack" | "hargaJualRentengan";
  }
> = {
  pcs: {
    label: "Pcs",
    short: "pcs",
    qtyKey: "qtyPcs",
    beliKey: "hargaSatuanPcs",
    jualKey: "hargaJualPcs",
  },
  rentengan: {
    label: "Rentengan",
    short: "rtg",
    qtyKey: "qtyRentengan",
    beliKey: "hargaSatuanRentengan",
    jualKey: "hargaJualRentengan",
  },
  pack: {
    label: "Pack",
    short: "pack",
    qtyKey: "qtyPack",
    beliKey: "hargaSatuanPack",
    jualKey: "hargaJualPack",
  },
  dus: {
    label: "Dus",
    short: "dus",
    qtyKey: "qty",
    beliKey: "hargaSatuan",
    jualKey: "hargaJual",
  },
};

/**
 * Get stock for a specific unit (rentengan, pack, or dus)
 */
export function getBarangUnitStock(item: Barang, satuan: SatuanBarang): number {
  return item[SATUAN_META[satuan].qtyKey] ?? 0;
}

/**
 * Get purchase price for a specific unit (rentengan, pack, or dus)
 */
export function getBarangUnitBeli(item: Barang, satuan: SatuanBarang): number {
  return item[SATUAN_META[satuan].beliKey] ?? 0;
}

/**
 * Get selling price for a specific unit (rentengan, pack, or dus)
 */
export function getBarangUnitJual(item: Barang, satuan: SatuanBarang): number {
  return item[SATUAN_META[satuan].jualKey] ?? 0;
}

/**
 * Check whether a unit has stock or pricing configured on a product
 */
export function isBarangUnitConfigured(item: Barang, satuan: SatuanBarang): boolean {
  return (
    getBarangUnitStock(item, satuan) > 0 ||
    getBarangUnitBeli(item, satuan) > 0 ||
    getBarangUnitJual(item, satuan) > 0
  );
}

/**
 * Tailwind badge classes for each product unit
 */
export function getSatuanBadgeClass(satuan: SatuanBarang, isDark: boolean): string {
  switch (satuan) {
    case "pcs":
      return isDark
        ? "bg-violet-900/40 text-violet-300"
        : "bg-violet-50 text-violet-700";
    case "rentengan":
      return isDark
        ? "bg-emerald-900/40 text-emerald-300"
        : "bg-emerald-50 text-emerald-700";
    case "pack":
      return isDark
        ? "bg-amber-900/40 text-amber-300"
        : "bg-amber-50 text-amber-700";
    case "dus":
      return isDark
        ? "bg-blue-900/40 text-blue-300"
        : "bg-blue-50 text-[#2d3a8c]";
  }
}

/**
 * Total stock across all units
 */
export function getTotalBarangStock(item: Barang): number {
  return SATUAN_LIST.reduce((sum, s) => sum + getBarangUnitStock(item, s), 0);
}

/**
 * Full unit label ("rentengan", "pack", or "dus")
 */
export function getSatuanLabel(satuan?: SatuanBarang): string {
  return SATUAN_META[satuan ?? "dus"].label.toLowerCase();
}

/**
 * Short unit label ("rtg", "pack", or "dus")
 */
export function getSatuanShort(satuan?: SatuanBarang): string {
  return SATUAN_META[satuan ?? "dus"].short;
}

/**
 * Format total quantity breakdown across rentengan, pack, and dus
 */
export function formatUnitSummary(
  items: { satuan?: SatuanBarang; jumlah: number }[],
  short = false
): string {
  const totals: Record<SatuanBarang, number> = {
    pcs: 0,
    rentengan: 0,
    pack: 0,
    dus: 0,
  };
  for (const item of items) {
    totals[item.satuan ?? "dus"] += item.jumlah;
  }
  const parts: string[] = [];
  for (const s of SATUAN_LIST) {
    if (totals[s] > 0) {
      parts.push(`${totals[s]} ${short ? getSatuanShort(s) : getSatuanLabel(s)}`);
    }
  }
  return parts.length > 0 ? parts.join(", ") : "0 dus";
}

/**
 * Calculate subtotal of a Barang item (based on cost price across all units)
 */
export function getSubtotal(item: Barang): number {
  return SATUAN_LIST.reduce(
    (sum, s) => sum + getBarangUnitStock(item, s) * getBarangUnitBeli(item, s),
    0
  );
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 9).toUpperCase();
}

/**
 * Format date string to Indonesian locale
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Format date range for summary header
 */
export function formatDateRange(start: Date, end: Date): string {
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
  const startStr = new Intl.DateTimeFormat("id-ID", { day: "numeric" }).format(start);
  const endStr = new Intl.DateTimeFormat("id-ID", opts).format(end);
  return `${startStr} - ${endStr}`;
}

/**
 * Export data to CSV and trigger download
 */
export function exportCSV(data: Barang[]): void {
  const unitHeaders = SATUAN_LIST.flatMap((s) => {
    const label = SATUAN_META[s].label;
    return [`Stok (${label})`, `Harga Beli/${label}`, `Harga Jual/${label}`];
  });
  const headers = [
    "No",
    "Nama Barang",
    "Kategori",
    ...unitHeaders,
    "Subtotal",
    "Tanggal",
    "Catatan",
  ];

  const rows = data.map((item, index) => [
    index + 1,
    item.nama,
    item.kategori,
    ...SATUAN_LIST.flatMap((s) => [
      getBarangUnitStock(item, s),
      getBarangUnitBeli(item, s),
      getBarangUnitJual(item, s),
    ]),
    getSubtotal(item),
    item.tanggal,
    item.catatan,
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row
        .map((cell) =>
          typeof cell === "string" && cell.includes(",")
            ? `"${cell}"`
            : String(cell)
        )
        .join(",")
    ),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `data-inventaris-${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
