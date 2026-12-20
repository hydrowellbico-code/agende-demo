"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowDown } from "./Icons";
import styles from "./Hero.module.css";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  const scrollToNext = () => {
    const next = ref.current?.nextElementSibling as HTMLElement | null;
    if (!next) return;
    const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    window.scrollTo({ top: next.offsetTop - headerHeight, behavior: "smooth" });
  };

  return (
    <section ref={ref} className={styles.hero}>
      <div className={styles.media}>
        <picture>
          <source media="(max-width: 699px)" srcSet="/agende-demo/img/hero-mobile.jpg" />
          <img src="/agende-demo/img/hero.jpg" alt="" width={1386} height={1109} fetchPriority="high" />
        </picture>
        <div className={styles.content}>
          <Link href="/collections/all-products" className={`button ${styles.cta}`}>
            Shop now
          </Link>
        </div>
      </div>
      <button
        type="button"
        className={`circle-button circle-button--lg circle-button--animate ${styles.next}`}
        onClick={scrollToNext}
      >
        <span className="sr-only">Navigate to next section</span>
        <ArrowDown />
      </button>
    </section>
  );
}
