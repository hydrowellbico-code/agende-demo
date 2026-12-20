"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Product } from "@/lib/products";
import ProductCard from "./ProductCard";
import styles from "./PairItWith.module.css";

type Tab = { title: string; href: string; products: Product[] };

export default function PairItWith({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (track) track.scrollBy({ left: direction * track.clientWidth, behavior: "smooth" });
  };

  return (
    <section className={styles.section}>
      <div className={`container ${styles.stack}`}>
        <div className={styles.header}>
          <p className="h6">pair it with</p>
          <div className={styles.tabs} role="tablist">
            {tabs.map((tab, index) => (
              <button
                key={tab.title}
                type="button"
                role="tab"
                className={`h2 ${styles.tab}`}
                aria-selected={active === index}
                onClick={() => {
                  setActive(index);
                  trackRef.current?.scrollTo({ left: 0 });
                }}
              >
                {tab.title}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.carousel}>
          <button type="button" className={`circle-button ${styles.prev}`} onClick={() => scroll(-1)}>
            <span className="sr-only">Previous</span>
            <svg viewBox="0 0 8 12" aria-hidden="true">
              <path d="M7 1 2 6l5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
          <div className={styles.track} ref={trackRef} key={active}>
            {tabs[active].products.map((product, index) => (
              <ProductCard key={product.handle} product={product} index={index} />
            ))}
          </div>
          <button type="button" className={`circle-button ${styles.next}`} onClick={() => scroll(1)}>
            <span className="sr-only">Next</span>
            <svg viewBox="0 0 8 12" aria-hidden="true">
              <path d="m1 1 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </div>

        <Link href={tabs[active].href} className={`button ${styles.viewAll}`}>
          View all
        </Link>
      </div>
    </section>
  );
}
