"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import pages from "@/data/pages.json";
import { products } from "@/lib/products";
import ProductCard from "./ProductCard";
import gridStyles from "./ProductGrid.module.css";
import styles from "./SearchView.module.css";

const searchablePages = [
  ...Object.entries(pages).map(([slug, page]) => ({ title: page.title, href: `/pages/${slug}`, text: page.html })),
  { title: "About", href: "/pages/about", text: "mission ambition Isobel Lorna agenda planner" },
  { title: "Our Promise", href: "/pages/a-page-of-her-own", text: "a page of her own give-back shelter agendes agenda" },
  { title: "Contact", href: "/pages/contact", text: "get in touch contact form" },
];

const sortOptions = [
  { value: "relevance", label: "Relevance" },
  { value: "price-ascending", label: "Price, low to high" },
  { value: "price-descending", label: "Price, high to low" },
] as const;

const matches = (haystack: string, terms: string[]) => {
  const text = haystack.toLowerCase();
  return terms.every((term) => text.includes(term));
};

function SearchForm({ initial }: { initial: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  return (
    <form
      role="search"
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        router.push(value.trim() ? `/search?q=${encodeURIComponent(value.trim())}` : "/search");
      }}
    >
      <input
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search for..."
        aria-label="Search for..."
        className={styles.input}
      />
      <button type="submit" className={styles.submit}>
        <span className="sr-only">Search</span>
        <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <circle cx="7.5" cy="7.5" r="6.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="m12.5 12.5 4.5 4.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
    </form>
  );
}

export default function SearchView() {
  const query = useSearchParams().get("q")?.trim() ?? "";
  const [sort, setSort] = useState<(typeof sortOptions)[number]["value"]>("relevance");

  const terms = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);

  const productResults = useMemo(() => {
    const found = products.filter((product) =>
      matches(`${product.title} ${product.type} ${product.description}`, terms),
    );
    if (sort === "price-ascending") return found.sort((a, b) => a.price - b.price);
    if (sort === "price-descending") return found.sort((a, b) => b.price - a.price);
    return found;
  }, [terms, sort]);

  const pageResults = useMemo(
    () => searchablePages.filter((page) => matches(`${page.title} ${page.text}`, terms)),
    [terms],
  );

  if (!query) {
    return (
      <section className="scheme-grey">
        <div className={`container container--xs ${styles.empty}`}>
          <h1 className="h4">Search</h1>
          <SearchForm initial="" key="empty" />
        </div>
      </section>
    );
  }

  const total = productResults.length + pageResults.length;

  return (
    <section className={`scheme-cream ${styles.section}`}>
      <div className={`container ${styles.stack}`}>
        <div className={styles.header}>
          <h1 className="h2">Search</h1>
          <p className="text-subdued">
            {total} {total === 1 ? "result" : "results"} for “{query}”
          </p>
          <SearchForm initial={query} key={query} />
        </div>

        {productResults.length > 0 && (
          <div className={styles.group}>
            <div className={styles.toolbar}>
              <p className="h6">Products</p>
              <label className={styles.sort}>
                <span className="smallcaps">Sort by</span>
                <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className={`${gridStyles.list} ${styles.grid}`}>
              {productResults.map((product, index) => (
                <ProductCard key={product.handle} product={product} index={index} />
              ))}
            </div>
          </div>
        )}

        {pageResults.length > 0 && (
          <div className={styles.group}>
            <p className="h6">Pages</p>
            <ul className={styles.pages}>
              {pageResults.map((page) => (
                <li key={page.href}>
                  <Link href={page.href} className="link">
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {total === 0 && <p className={styles.noResults}>No results could be found. Please check the spelling or use a different word or phrase.</p>}
      </div>
    </section>
  );
}
