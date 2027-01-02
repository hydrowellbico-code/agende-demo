import type { Metadata } from "next";
import { IBM_Plex_Serif, Montserrat } from "next/font/google";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/components/CartProvider";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import VipTeaser from "@/components/VipTeaser";
import "./globals.css";

// Same families as the live store since its January 2027 refresh.
const heading = Montserrat({
  variable: "--font-heading",
  weight: "700",
  subsets: ["latin"],
});

const text = IBM_Plex_Serif({
  variable: "--font-text",
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "AGENDES | Luxury Leather A5 Agendas & Planners",
    template: "%s | AGENDES",
  },
  description: "Portfolio reproduction of the AGENDES storefront (not the official site).",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" translate="no" suppressHydrationWarning className={`${heading.variable} ${text.variable}`}>
      <body className="scheme-bordeaux">
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <VipTeaser />
        </CartProvider>
      </body>
    </html>
  );
}
