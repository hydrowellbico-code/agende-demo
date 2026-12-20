import type { Metadata } from "next";
import CartPage from "@/components/CartPage";

export const metadata: Metadata = { title: "Your Shopping Cart" };

export default function Cart() {
  return <CartPage />;
}
