"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice, productUrl } from "@/lib/products";
import { useCart } from "./CartProvider";
import { CloseIcon } from "./Icons";
import styles from "./CartDrawer.module.css";

const Minus = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M0 6h12" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const Plus = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export default function CartDrawer() {
  const { lines, total, isOpen, close, setQuantity } = useCart();
  const [noteOpen, setNoteOpen] = useState(false);
  const empty = lines.length === 0;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  return (
    <>
      <div className={`${styles.overlay} ${isOpen ? styles.visible : ""}`} onClick={close} />
      <aside
        className={`${styles.drawer} ${empty ? "scheme-cream" : "scheme-grey"} ${isOpen ? styles.open : ""} ${noteOpen ? styles.noteOpen : ""}`}
        aria-label="Cart"
        aria-hidden={!isOpen}
      >
        <div className={styles.header}>
          <p className="h4">Cart</p>
          <button type="button" onClick={close} className={styles.close}>
            <span className="sr-only">Close</span>
            <CloseIcon />
          </button>
        </div>

        {empty ? (
          <div className={styles.empty}>
            <p className="h5">Your cart is empty</p>
          </div>
        ) : (
          <>
            <ul className={styles.lines}>
              {lines.map(({ key, product, quantity, components, plan }) => (
                <li key={key} className={styles.line}>
                  <img src={product.images[0]} alt="" width={120} height={150} />
                  <div className={styles.lineInfo}>
                    <div className={styles.lineTitle}>
                      <Link href={productUrl(product.handle)} className="h6" onClick={close}>
                        {product.title}
                      </Link>
                      <span className="h6 text-subdued">{formatPrice(product.price)}</span>
                      {plan && <p className="text-subdued">{plan}</p>}
                      {components && (
                        <ul className={styles.components}>
                          {components.map((item) => (
                            <li key={item.title}>
                              {item.title}: × {item.quantity}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className={styles.lineActions}>
                      <div className={styles.quantity}>
                        <button type="button" onClick={() => setQuantity(key, quantity - 1)}>
                          <span className="sr-only">Decrease quantity</span>
                          <Minus />
                        </button>
                        <span>{quantity}</span>
                        <button type="button" onClick={() => setQuantity(key, quantity + 1)}>
                          <span className="sr-only">Increase quantity</span>
                          <Plus />
                        </button>
                      </div>
                      <button type="button" className={`link ${styles.remove}`} onClick={() => setQuantity(key, 0)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className={styles.footer}>
              <div className={styles.footerTop}>
                <button type="button" className="link-faded-reverse" onClick={() => setNoteOpen(true)}>
                  Add a order note
                </button>
                <p className="text-subdued">Taxes and shipping calculated at checkout</p>
              </div>
              <Link href="/cart" className={`button ${styles.checkout}`} onClick={close}>
                Checkout
                <span className={styles.checkoutPrice}>{formatPrice(total)}</span>
              </Link>
            </div>

            <div className={styles.notePanel} aria-hidden={!noteOpen}>
              <label htmlFor="cart-note" className="h6">
                Order note (optional)
              </label>
              <textarea id="cart-note" rows={3} placeholder="How can we help?" className={styles.noteInput} />
              <button type="button" className="button" onClick={() => setNoteOpen(false)}>
                Save note
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
