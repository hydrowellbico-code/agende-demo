"use client";

import Link from "next/link";
import { formatPrice, productUrl, type Product } from "@/lib/products";
import { useCart } from "./CartProvider";
import { PlusIcon } from "./Icons";
import Reveal from "./Reveal";
import styles from "./ProductGrid.module.css";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { add } = useCart();
  const [image, hoverImage] = product.images;
  const href = productUrl(product.handle);

  return (
    <Reveal as="article" className={styles.card} delay={(index % 5) * 80}>
      <div className={styles.figure}>
        <Link href={href} className={styles.media} draggable={false}>
          <img src={image} alt={product.title} width={1200} height={1500} className={styles.primary} loading="lazy" />
          {hoverImage && (
            <img
              src={hoverImage}
              alt=""
              aria-hidden="true"
              width={1200}
              height={1500}
              className={styles.secondary}
              loading="lazy"
            />
          )}
        </Link>
        <button type="button" className={styles.quickAdd} onClick={() => add(product)}>
          <span className="sr-only">Add to cart</span>
          <PlusIcon />
        </button>
      </div>
      <div className={styles.info}>
        <Link href={href} className="h6">
          {product.title}
        </Link>
        <span className="h6 text-subdued">
          <span className="sr-only">Sale price</span>
          {formatPrice(product.price)}
        </span>
      </div>
    </Reveal>
  );
}
