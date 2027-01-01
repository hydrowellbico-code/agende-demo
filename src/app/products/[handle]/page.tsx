import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PairItWith from "@/components/PairItWith";
import ProductGallery from "@/components/ProductGallery";
import ProductInfo from "@/components/ProductInfo";
import { collectionUrl, getCollection, getCollectionProducts, getPairingCollections, getProduct, products } from "@/lib/products";
import { getSwatches } from "@/lib/swatches";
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

  const tabs = getPairingCollections(product).map((tab) => ({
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
            <ProductInfo product={product} swatches={getSwatches(product)} />
          </div>
        </div>
      </section>
      <PairItWith tabs={tabs} />
    </div>
  );
}
