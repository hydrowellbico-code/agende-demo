"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatPrice, productUrl, SUBSCRIPTION_DISCOUNT, type Product } from "@/lib/products";
import { usePreorderDescription } from "@/lib/preorder";
import type { Swatches } from "@/lib/swatches";
import { subscriptionPlanName, useCart } from "./CartProvider";
import { QuestionIcon, ShopLogo } from "./Icons";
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

/** Thumbnails linking to the same product in another colour (or to another paper refill) */
function SwatchPicker({ swatches, handle }: { swatches: Swatches; handle: string }) {
  const current = swatches.options.find((option) => option.handle === handle);
  return (
    <div className={styles.swatches}>
      <p>
        {swatches.label}: {current?.name}
      </p>
      <div className={styles.swatchList} role="group" aria-label={swatches.label}>
        {swatches.options.map((option) => (
          <Link
            key={option.handle}
            href={productUrl(option.handle)}
            className={styles.swatch}
            aria-label={option.name}
            title={option.name}
            aria-current={option.handle === handle ? "page" : undefined}
          >
            <img src={option.image} alt="" width={60} height={60} />
          </Link>
        ))}
      </div>
    </div>
  );
}

type SubscriptionPickerProps = {
  product: Product;
  months: number[];
  selected: number | null;
  onSelect: (months: number | null) => void;
};

function SubscriptionPicker({ product, months, selected, onSelect }: SubscriptionPickerProps) {
  return (
    <fieldset className={styles.subscription}>
      <legend className="sr-only">Purchase options</legend>
      <div className={styles.plans}>
        <div className={styles.planGroup}>
          <label className={styles.plan}>
            <input type="radio" name="purchase-option" checked={selected === null} onChange={() => onSelect(null)} />
            <span>One-time purchase</span>
            <span className={styles.planPrice}>{formatPrice(product.price)} GBP</span>
          </label>
        </div>
        <div className={styles.planGroup}>
          <p>Subscribe</p>
          {months.map((count) => (
            <label key={count} className={`${styles.plan} ${styles.subscriptionPlan}`}>
              <input
                type="radio"
                name="purchase-option"
                checked={selected === count}
                onChange={() => onSelect(count)}
              />
              <span>{subscriptionPlanName(count)}</span>
              <span className={styles.planPrice}>{formatPrice(product.price - SUBSCRIPTION_DISCOUNT)} GBP</span>
            </label>
          ))}
        </div>
      </div>
      <p className={styles.planNote}>Auto-renews, skip or cancel anytime.</p>
    </fieldset>
  );
}

/** Shop Pay only splits orders from this amount */
const INSTALMENT_MINIMUM = 50;

export default function ProductInfo({ product, swatches }: { product: Product; swatches: Swatches | null }) {
  const { add } = useCart();
  const description = usePreorderDescription(product.description);
  const [quantity, setQuantity] = useState(1);
  const [subscription, setSubscription] = useState<number | null>(null);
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

  const swatchPicker = swatches && <SwatchPicker swatches={swatches} handle={product.handle} />;
  // The full sets show their colours above the accordions, the other products below
  const swatchesFirst = product.type === "";

  return (
    <>
      <div className={styles.info}>
        <h1 className={`h3 ${styles.title}`}>{product.title}</h1>
        <p className={`h4 text-subdued ${styles.price}`}>
          <span className="sr-only">Sale price</span>
          {formatPrice(product.price)}
        </p>
        <p className={styles.paymentTerms}>
          {product.price >= INSTALMENT_MINIMUM ? (
            <>
              Pay in 3 interest-free instalments of <b>£{(product.price / 3).toFixed(2)}</b>
            </>
          ) : (
            <>
              Pay in 3 interest-free instalments for orders over <b>£{INSTALMENT_MINIMUM.toFixed(2)}</b>
            </>
          )}{" "}
          with{" "}
          <span className={styles.shopGroup}>
            <span className={styles.shopLogo}>
              <ShopLogo />
            </span>
            <span className={styles.question}>
              <QuestionIcon />
            </span>
          </span>
        </p>

        <hr className={styles.separator} />

        {description && (
          <div className={`prose ${styles.description}`} dangerouslySetInnerHTML={{ __html: description }} />
        )}

        {swatchesFirst && swatchPicker}

        {product.accordions.length > 0 && (
          <div className={styles.accordionGroup}>
            {product.accordions.map((accordion) => (
              <Accordion key={accordion.title} {...accordion} />
            ))}
          </div>
        )}

        {!swatchesFirst && swatchPicker}

        {product.subscriptionMonths && (
          <SubscriptionPicker
            product={product}
            months={product.subscriptionMonths}
            selected={subscription}
            onSelect={setSubscription}
          />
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
          <button type="button" className="button button--outline" onClick={() => add(product, quantity, subscription)}>
            Add to cart
          </button>
          <button type="button" className={styles.shopPay}>
            Buy with <ShopLogo />
            <span className={styles.pay}>Pay</span>
          </button>
          <button type="button" className={`link ${styles.morePayment}`}>
            More payment options
          </button>
          {subscription && (
            <p className={styles.recurringTerms}>
              This item is a deferred, subscription, or recurring purchase. By continuing, I agree to the{" "}
              <span className="link">cancellation policy</span> and authorize you to charge my payment method at the
              prices, frequency and dates listed on this page until my order is fulfilled or I cancel, if permitted.
            </p>
          )}
        </div>
      </div>

      <div
        className={`scheme-bordeaux ${styles.stickyBar} ${showStickyBar ? styles.stickyBarVisible : ""}`}
        aria-hidden={!showStickyBar}
      >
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
          onClick={() => add(product, quantity, subscription)}
        >
          Add to cart
        </button>
      </div>
    </>
  );
}
