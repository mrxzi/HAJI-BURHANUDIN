"use client";

import { useState, useCallback } from "react";
import { Barang, CartItem, SatuanBarang } from "@/lib/types";
import {
  getBarangUnitBeli,
  getBarangUnitJual,
  getBarangUnitStock,
} from "@/lib/utils";

export function useCartStore() {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = useCallback(
    (barang: Barang, satuan: SatuanBarang = "dus") => {
      const maxStock = getBarangUnitStock(barang, satuan);
      if (maxStock <= 0) return;
      setCart((prev) => {
        const existing = prev.find(
          (c) => c.barang.id === barang.id && c.satuan === satuan
        );
        if (existing) {
          return prev.map((c) =>
            c.barang.id === barang.id && c.satuan === satuan
              ? { ...c, jumlah: Math.min(c.jumlah + 1, maxStock) }
              : c
          );
        }
        return [...prev, { barang, satuan, jumlah: 1 }];
      });
    },
    []
  );

  const removeFromCart = useCallback(
    (barangId: string, satuan: SatuanBarang = "dus") => {
      setCart((prev) =>
        prev.filter(
          (c) => !(c.barang.id === barangId && c.satuan === satuan)
        )
      );
    },
    []
  );

  const updateQuantity = useCallback(
    (barangId: string, satuan: SatuanBarang, jumlah: number) => {
      if (jumlah <= 0) {
        setCart((prev) =>
          prev.filter(
            (c) => !(c.barang.id === barangId && c.satuan === satuan)
          )
        );
        return;
      }
      setCart((prev) =>
        prev.map((c) => {
          if (c.barang.id !== barangId || c.satuan !== satuan) return c;
          const maxStock = getBarangUnitStock(c.barang, satuan);
          return { ...c, jumlah: Math.min(jumlah, maxStock) };
        })
      );
    },
    []
  );

  /** Set absolute cart qty for a product unit (0 removes). Uses latest barang snapshot. */
  const setQuantity = useCallback(
    (barang: Barang, satuan: SatuanBarang, jumlah: number) => {
      if (jumlah <= 0) {
        setCart((prev) =>
          prev.filter(
            (c) => !(c.barang.id === barang.id && c.satuan === satuan)
          )
        );
        return;
      }
      const maxStock = getBarangUnitStock(barang, satuan);
      const capped = Math.min(jumlah, maxStock);
      if (capped <= 0) return;
      setCart((prev) => {
        const exists = prev.some(
          (c) => c.barang.id === barang.id && c.satuan === satuan
        );
        if (exists) {
          return prev.map((c) =>
            c.barang.id === barang.id && c.satuan === satuan
              ? { barang, satuan, jumlah: capped }
              : c
          );
        }
        return [...prev, { barang, satuan, jumlah: capped }];
      });
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const totalItems = cart.reduce((sum, c) => sum + c.jumlah, 0);
  const subtotal = cart.reduce(
    (sum, c) => sum + c.jumlah * getBarangUnitJual(c.barang, c.satuan),
    0
  );
  const totalKeuntungan = cart.reduce(
    (sum, c) =>
      sum +
      c.jumlah *
        (getBarangUnitJual(c.barang, c.satuan) -
          getBarangUnitBeli(c.barang, c.satuan)),
    0
  );

  return {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    setQuantity,
    clearCart,
    totalItems,
    subtotal,
    totalKeuntungan,
  };
}
