"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { ChevronDown, CloseIcon } from "./Icons";
import ProductCard from "./ProductCard";
import gridStyles from "./ProductGrid.module.css";
import styles from "./CollectionView.module.css";

type Layout = "large" | "medium" | "compact";

const sortOptions = [
  { value: "manual", label: "Featured" },
  { value: "best-selling", label: "Best selling" },
  { value: "title-ascending", label: "Alphabetically, A-Z" },
  { value: "title-descending", label: "Alphabetically, Z-A" },
  { value: "price-ascending", label: "Price, low to high" },
  { value: "price-descending", label: "Price, high to low" },
  { value: "created-ascending", label: "Date, old to new" },
  { value: "created-descending", label: "Date, new to old" },
] as const;

type SortValue = (typeof sortOptions)[number]["value"];

function sortProducts(products: Product[], sort: SortValue) {
  const sorted = [...products];
  switch (sort) {
    case "title-ascending":
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case "title-descending":
      return sorted.sort((a, b) => b.title.localeCompare(a.title));
    case "price-ascending":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-descending":
      return sorted.sort((a, b) => b.price - a.price);
    case "created-ascending":
      return sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    case "created-descending":
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    default:
      return sorted;
  }
}

// Layout switch icons, as drawn by the original theme (18px)
const layoutIcons = {
  single: <path d="M0 0h18v18H0z" />,
  twoByTwo: (
    <>
      <path d="M0 0h8v8H0zM10 0h8v8h-8zM0 10h8v8H0zM10 10h8v8h-8z" />
    </>
  ),
  threeByThree: (
    <path d="M0 0h4v4H0zM7 0h4v4H7zM14 0h4v4h-4zM0 7h4v4H0zM7 7h4v4H7zM14 7h4v4h-4zM0 14h4v4H0zM7 14h4v4H7zM14 14h4v4h-4z" />
  ),
  bars: <path d="M0 0h18v2H0zM0 4h18v2H0zM0 8h18v2H0zM0 12h18v2H0zM0 16h18v2H0z" />,
};

const LayoutIcon = ({ icon }: { icon: keyof typeof layoutIcons }) => (
  <svg width={18} height={18} viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
    {layoutIcons[icon]}
  </svg>
);

export default function CollectionView({ products }: { products: Product[] }) {
  const [sort, setSort] = useState<SortValue>("manual");
  const [sortOpen, setSortOpen] = useState(false);
  const [mobileLayout, setMobileLayout] = useState<"large" | "medium">("medium");
  const [desktopLayout, setDesktopLayout] = useState<Layout>("medium");
  const sortRef = useRef<HTMLDivElement>(null);

  const sorted = useMemo(() => sortProducts(products, sort), [products, sort]);

  useEffect(() => {
    if (!sortOpen) return;
    const onClick = (event: MouseEvent) => {
      if (!sortRef.current?.contains(event.target as Node)) setSortOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setSortOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [sortOpen]);

  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.stack}>
          <div className={styles.toolbar}>
            <div className={styles.buttonList}>
              <div className={styles.buttonContainer} ref={sortRef}>
                <button
                  type="button"
                  className={`${styles.button} ${styles.sortButton} ${sortOpen ? styles.active : ""} heading`}
                  aria-expanded={sortOpen}
                  onClick={() => setSortOpen((v) => !v)}
                >
                  Sort by
                  <ChevronDown />
                </button>
                {sortOpen && <div className={styles.overlay} onClick={() => setSortOpen(false)} />}
                {sortOpen && (
                  <div className={`${styles.popover} scheme-bordeaux`} role="dialog" aria-label="Sort by">
                    <div className={styles.popoverHeader}>
                      <p className="h4">Sort by</p>
                      <button type="button" onClick={() => setSortOpen(false)} className={styles.popoverClose}>
                        <span className="sr-only">Close</span>
                        <CloseIcon />
                      </button>
                    </div>
                    <div className={styles.valueList} role="listbox">
                      {sortOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          role="option"
                          aria-selected={sort === option.value}
                          className={styles.valueOption}
                          onClick={() => {
                            setSort(option.value);
                            setSortOpen(false);
                          }}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <p className={`${styles.count} h6 text-subdued`}>{products.length} products</p>

            <div className={`${styles.layoutSwitch} ${styles.mobileOnly}`}>
              {(["large", "medium"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`${styles.button} ${mobileLayout === value ? styles.active : ""}`}
                  aria-label={value === "large" ? "Switch to larger product images" : "Switch to smaller product images"}
                  onClick={() => setMobileLayout(value)}
                >
                  <LayoutIcon icon={value === "large" ? "single" : "twoByTwo"} />
                </button>
              ))}
            </div>
            <div className={`${styles.layoutSwitch} ${styles.desktopOnly}`}>
              {(["large", "medium", "compact"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`${styles.button} ${desktopLayout === value ? styles.active : ""}`}
                  aria-label={`Switch to ${value === "large" ? "larger" : value === "medium" ? "smaller" : "compact"} product images`}
                  onClick={() => setDesktopLayout(value)}
                >
                  <LayoutIcon icon={value === "large" ? "twoByTwo" : value === "medium" ? "threeByThree" : "bars"} />
                </button>
              ))}
            </div>
          </div>

          <div
            className={`${gridStyles.list} ${styles.grid}`}
            data-mobile-layout={mobileLayout}
            data-desktop-layout={desktopLayout}
          >
            {sorted.map((product, index) => (
              <ProductCard key={product.handle} product={product} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
