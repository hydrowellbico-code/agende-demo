"use client";
import { paymentDisabled } from "@/components/PortfolioBanner";

import { useEffect, useRef, useState } from "react";
import { formatPrice, type Product } from "@/lib/products";
import { useCart } from "./CartProvider";
import styles from "./ProductInfo.module.css";

function Accordion({ title, html }: { title: string; html: string }) {
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState<number | "auto">(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const toggle = () => {
    const contentHeight = contentRef.current?.scrollHeight ?? 0;
    if (open) {
      // Freeze the current height first so the collapse can animate from it
      setHeight(contentHeight);
      requestAnimationFrame(() => requestAnimationFrame(() => setHeight(0)));
    } else {
      setHeight(contentHeight);
    }
    setOpen(!open);
  };

  return (
    <div className={styles.accordion}>
      <button type="button" className={`${styles.toggle} h6`} aria-expanded={open} onClick={toggle}>
        <span>{title}</span>
        <span className={styles.plus} aria-hidden="true" />
      </button>
      <div
        className={styles.accordionBody}
        style={{ height }}
        onTransitionEnd={() => open && setHeight("auto")}
        aria-hidden={!open}
      >
        <div
          ref={contentRef}
          className={`${styles.accordionContent} ${open ? styles.contentVisible : ""} prose`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}

const MinusIcon = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M0 6h12" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const PlusSmallIcon = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export default function ProductInfo({ product }: { product: Product }) {
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  // Sticky bar: visible once the product form is above the viewport, hidden again when the footer shows up
  useEffect(() => {
    const form = formRef.current;
    const footer = document.querySelector("footer");
    if (!form) return;
    let formPassed = false;
    let footerVisible = false;
    const update = () => setShowStickyBar(formPassed && !footerVisible);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === form) formPassed = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
        else footerVisible = entry.isIntersecting;
      });
      update();
    });
    observer.observe(form);
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const installment = product.price >= 50 ? Math.round((product.price / 3) * 100) / 100 : null;

  return (
    <>
      <div className={styles.info}>
        <h1 className={`h3 ${styles.title}`}>{product.title}</h1>
        <p className={`h4 text-subdued ${styles.price}`}>
          <span className="sr-only">Sale price</span>
          {formatPrice(product.price)}
        </p>
        {installment && (
          <p className={styles.paymentTerms}>
            Pay in 3 interest-free instalments of £{installment} with <span className={styles.shop}>shop</span>{" "}
            <span className="link">Learn more</span>
          </p>
        )}

        <hr className={styles.separator} />

        {product.description && (
          <div className={`prose ${styles.description}`} dangerouslySetInnerHTML={{ __html: product.description }} />
        )}

        {product.accordions.length > 0 && (
          <div className={styles.accordionGroup}>
            {product.accordions.map((accordion) => (
              <Accordion key={accordion.title} {...accordion} />
            ))}
          </div>
        )}

        <div className={styles.quantity}>
          <button type="button" disabled={quantity <= 1} onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
            <span className="sr-only">Decrease quantity</span>
            <MinusIcon />
          </button>
          <input
            type="number"
            min={1}
            value={quantity}
            aria-label="Change quantity"
            onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
          />
          <button type="button" onClick={() => setQuantity((q) => q + 1)}>
            <span className="sr-only">Increase quantity</span>
            <PlusSmallIcon />
          </button>
        </div>

        <div className={styles.buyButtons} ref={formRef}>
          <button type="button" className="button button--outline" onClick={() => add(product, quantity)}>
            Add to cart
          </button>
          <button type="button" className={styles.shopPay} onClick={paymentDisabled}>
            Buy with <span className={styles.shop}>shop</span>
          </button>
          <button type="button" className={`link ${styles.morePayment}`} onClick={paymentDisabled}>
            More payment options
          </button>
        </div>
      </div>

      <div className={`${styles.stickyBar} ${showStickyBar ? styles.stickyBarVisible : ""}`} aria-hidden={!showStickyBar}>
        <div className={styles.stickyInfo}>
          <img src={product.images[0]} alt="" width={60} height={75} />
          <div>
            <p className="h6">{product.title}</p>
            <p className="h6 text-subdued">{formatPrice(product.price)}</p>
          </div>
        </div>
        <button
          type="button"
          className={`button ${styles.stickyButton}`}
          tabIndex={showStickyBar ? 0 : -1}
          onClick={() => add(product, quantity)}
        >
          Add to cart
        </button>
      </div>
    </>
  );
}
