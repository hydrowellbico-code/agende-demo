import Link from "next/link";
import Hero from "@/components/Hero";
import ProductGrid from "@/components/ProductGrid";
import { collectionUrl } from "@/lib/products";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <Hero />
      <section className={`${styles.richText} scheme-bordeaux`}>
        <div className="container container--xs">
          <p className="h5">SOLD OUT - PRE-ORDER NOW over 100,000+ wait list</p>
          <Link href={collectionUrl("all-products")} className={`link ${styles.shopAll}`}>
            Shop All
          </Link>
        </div>
      </section>
      <ProductGrid />
    </>
  );
}
