import type { Metadata } from "next";
import { Krona_One, Tinos } from "next/font/google";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/components/CartProvider";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import VipTeaser from "@/components/VipTeaser";
import PortfolioBanner from "@/components/PortfolioBanner";
import "./globals.css";

// Free stand-ins for the licensed "PP Monument Extended" and "Office Times Round".
const heading = Krona_One({
  variable: "--font-heading",
  weight: "400",
  subsets: ["latin"],
});

const text = Tinos({
  variable: "--font-text",
  weight: ["400", "700"],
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
          <PortfolioBanner />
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
