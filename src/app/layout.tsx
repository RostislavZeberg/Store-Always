// src/app/layout.tsx
import { Inter } from "next/font/google";
import { ReduxProvider } from "./ReduxProvider";
import { Header } from "@/components/Header";
import { AuthForm } from "@/modal/AuthForm";
import { Background } from "@/components/Background";
import { Footer } from "@/components/Footer";
import "@/styles/globals.scss";
import type { Metadata } from "next";
import { ChatWidget } from "@/components/AIChat";
import { ThemeProvider } from "@/context/ThemeContext";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Store Always",
  description: "There is a huge selection of products in our Store Always",
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }],
  },
  other: {
    "theme-color": "#4b6cb7",
  },
};

export const viewport = {
  themeColor: "#4b6cb7",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <ThemeProvider>
          <ReduxProvider>
            <Header />
            <>{children}</>
            <AuthForm />
            <Background />
            <Footer />
            <ChatWidget />
          </ReduxProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
