// src\app\favorites\page.tsx
import { FavoritesList } from "@/components/FavoritesList";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Favorites Products | Shop Online",
  robots: "noindex",
};

export default function Favorites() {
  return <FavoritesList />;
}
