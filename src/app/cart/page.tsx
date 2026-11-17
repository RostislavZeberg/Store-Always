// src\app\cart\page.tsx
import { Cart } from "@/components/Cart";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart | Shop Online",
  robots: "noindex",
};

export default function CartPage() {
  return <Cart />;
}
