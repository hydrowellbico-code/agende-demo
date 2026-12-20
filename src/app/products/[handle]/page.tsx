import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PairItWith from "@/components/PairItWith";
import ProductGallery from "@/components/ProductGallery";
import ProductInfo from "@/components/ProductInfo";
import { collectionUrl, getCollection, getCollectionProducts, getProduct, pairingCollections, products } from "@/lib/products";
import styles from "./page.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((product) => ({ handle: product.handle }));
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  return { title: getProduct(handle)?.title };
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const product = getProduct(handle);
  if (!product) notFound();

  const tabs = pairingCollections.map((tab) => ({
    title: tab.title,
    href: collectionUrl(tab.handle),
    products: getCollectionProducts(getCollection(tab.handle)!),
  }));

  return (
    <div className="scheme-cream">
      <section className={styles.section}>
        <div className={`container ${styles.container}`}>
          <div className={styles.product}>
            <ProductGallery images={product.images} title={product.title} />
            <ProductInfo product={product} />
          </div>
        </div>
      </section>
      <PairItWith tabs={tabs} />
    </div>
  );
}
