export type SatuanBarang = "pcs" | "rentengan" | "pack" | "dus";

export const SATUAN_LIST: SatuanBarang[] = ["pcs", "rentengan", "pack", "dus"];

export interface Barang {
  id: string;
  nama: string;
  kategori: Kategori;
  qty: number;
  hargaSatuan: number;
  hargaJual: number;
  qtyPcs?: number;
  hargaSatuanPcs?: number;
  hargaJualPcs?: number;
  qtyPack?: number;
  hargaSatuanPack?: number;
  hargaJualPack?: number;
  qtyRentengan?: number;
  hargaSatuanRentengan?: number;
  hargaJualRentengan?: number;
  catatan: string;
  tanggal: string;
  gambar?: string; // base64 data URL
}

export type Kategori =
  | "Jajanan/Snack"
  | "Makanan Ringan"
  | "Biskuit & Wafer"
  | "Roti & Kue"
  | "Permen & Cokelat"
  | "Kacang & Keripik"
  | "Mie Instan"
  | "Makanan Instan & Kaleng"
  | "Bumbu Dapur & Saus"
  | "Bahan Kue"
  | "Frozen Food"
  | "Susu & Olahan"
  | "Kopi, Teh & Sereal"
  | "Minuman"
  | "Sembako"
  | "Sabun & Deterjen"
  | "Lainnya";

export const KATEGORI_LIST: Kategori[] = [
  "Jajanan/Snack",
  "Makanan Ringan",
  "Biskuit & Wafer",
  "Roti & Kue",
  "Permen & Cokelat",
  "Kacang & Keripik",
  "Mie Instan",
  "Makanan Instan & Kaleng",
  "Bumbu Dapur & Saus",
  "Bahan Kue",
  "Frozen Food",
  "Susu & Olahan",
  "Kopi, Teh & Sereal",
  "Minuman",
  "Sembako",
  "Sabun & Deterjen",
  "Lainnya",
];

export type SortOption =
  | "subtotal-desc"
  | "subtotal-asc"
  | "nama-asc"
  | "nama-desc"
  | "qty-desc";

// Cart item for checkout
export interface CartItem {
  barang: Barang;
  satuan: SatuanBarang;
  jumlah: number;
}

// Payment method
export type MetodePembayaran = "tunai" | "non-tunai";

// Transaction record
export interface Transaksi {
  id: string;
  tanggal: string;
  waktu: string;
  namaCustomer: string;
  alamat?: string;
  items: {
    namaBarang: string;
    gambar?: string;
    satuan?: SatuanBarang;
    jumlah: number;
    hargaSatuan: number;
    hargaJual: number;
    subtotal: number;
  }[];
  subtotal: number;
  total: number;
  keuntungan: number;
  metodePembayaran: MetodePembayaran;
  cashDibayar: number;
  kembalian: number;
  kasir: string;
}
