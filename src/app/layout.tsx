// src/app/layout.tsx
import { Inter } from "next/font/google";
import { ReduxProvider } from "./ReduxProvider";
import { Header } from "@/components/Header";
import { AuthForm } from "@/modal/AuthForm";
import { Background } from "@/components/Background";
import { Footer } from "@/components/Footer";
import { ChatWidget } from "@/components/AIChat";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/components/Toast/ToastProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary/ErrorBoundary";
import "@/styles/globals.scss";
import type { Metadata, Viewport } from "next";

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
};

export const viewport: Viewport = {
  themeColor: "#4b6cb7",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className={inter.className}>
      <body>
        <ErrorBoundary>
          <ThemeProvider>
            <ToastProvider>
              <ReduxProvider>
                <Header />
                <main>{children}</main>
                <AuthForm />
                <Background />
                <Footer />
                <ChatWidget />
              </ReduxProvider>
            </ToastProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
