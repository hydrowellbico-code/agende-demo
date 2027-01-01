"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { SUBSCRIPTION_DISCOUNT, type Product } from "@/lib/products";

/** A component of a "Build Your Agenda" bundle, listed under the bundle line like the original cart. */
export type BundleComponent = { title: string; quantity: number };

export type CartLine = {
  /** Handle (plus rhythm for subscriptions) for regular lines, a unique id for bundle lines (each build is its own line). */
  key: string;
  product: Product;
  quantity: number;
  components?: BundleComponent[];
  /** Name of the chosen subscription, shown under the product title. */
  plan?: string;
};

type AddOptions = { openDrawer?: boolean };

type CartContextValue = {
  lines: CartLine[];
  count: number;
  total: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (product: Product, quantity?: number, subscriptionMonths?: number | null) => void;
  addBundle: (product: Product, components: BundleComponent[], options?: AddOptions) => void;
  setQuantity: (key: string, quantity: number) => void;
};

export const subscriptionPlanName = (months: number) =>
  `Deliver every ${months} months, £${SUBSCRIPTION_DISCOUNT.toFixed(2)} off`;

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const add = useCallback((product: Product, quantity = 1, subscriptionMonths: number | null = null) => {
    const line: CartLine = subscriptionMonths
      ? {
          key: `${product.handle}:${subscriptionMonths}`,
          product: { ...product, price: product.price - SUBSCRIPTION_DISCOUNT },
          quantity,
          plan: subscriptionPlanName(subscriptionMonths),
        }
      : { key: product.handle, product, quantity };
    setLines((current) => {
      const existing = current.find(({ key }) => key === line.key);
      if (existing) {
        return current.map((item) =>
          item === existing ? { ...item, quantity: item.quantity + quantity } : item,
        );
      }
      return [...current, line];
    });
    setIsOpen(true);
  }, []);

  const addBundle = useCallback(
    (product: Product, components: BundleComponent[], { openDrawer = true }: AddOptions = {}) => {
      setLines((current) => [...current, { key: `${product.handle}:${Date.now()}`, product, quantity: 1, components }]);
      if (openDrawer) setIsOpen(true);
    },
    [],
  );

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines((current) =>
      quantity <= 0
        ? current.filter((line) => line.key !== key)
        : current.map((line) => (line.key === key ? { ...line, quantity } : line)),
    );
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      total: lines.reduce((sum, line) => sum + line.quantity * line.product.price, 0),
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      add,
      addBundle,
      setQuantity,
    }),
    [lines, isOpen, add, addBundle, setQuantity],
  );

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
