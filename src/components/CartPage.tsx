"use client";
import { paymentDisabled } from "@/components/PortfolioBanner";

import Link from "next/link";
import { formatPrice, productUrl } from "@/lib/products";
import { useCart } from "./CartProvider";
import EmptyState from "./EmptyState";
import styles from "./CartPage.module.css";

export default function CartPage() {
  const { lines, total, setQuantity } = useCart();

  if (lines.length === 0) {
    return (
      <EmptyState title="Cart" action={{ label: "Continue shopping", href: "/collections/all" }}>
        <p>Your cart is empty</p>
      </EmptyState>
    );
  }

  return (
    <section className={`scheme-grey ${styles.section}`}>
      <div className={`container ${styles.container}`}>
        <h1 className="h2">Cart</h1>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className="smallcaps">Product</th>
              <th className="smallcaps">Quantity</th>
              <th className="smallcaps">Total</th>
            </tr>
          </thead>
          <tbody>
            {lines.map(({ key, product, quantity, components }) => (
              <tr key={key}>
                <td>
                  <div className={styles.product}>
                    <img src={product.images[0]} alt="" width={96} height={120} />
                    <div>
                      <Link href={productUrl(product.handle)} className="h6">
                        {product.title}
                      </Link>
                      <p className="text-subdued">{formatPrice(product.price)}</p>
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
                  </div>
                </td>
                <td>
                  <div className={styles.quantity}>
                    <button type="button" onClick={() => setQuantity(key, quantity - 1)}>
                      <span className="sr-only">Decrease quantity</span>−
                    </button>
                    <span>{quantity}</span>
                    <button type="button" onClick={() => setQuantity(key, quantity + 1)}>
                      <span className="sr-only">Increase quantity</span>+
                    </button>
                  </div>
                  <button type="button" className={`link ${styles.remove}`} onClick={() => setQuantity(key, 0)}>
                    Remove
                  </button>
                </td>
                <td className="h6">{formatPrice(product.price * quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={styles.cartFooter}>
          <div className={styles.note}>
            <label htmlFor="cart-page-note" className="h6">
              Add a order note
            </label>
            <textarea id="cart-page-note" rows={4} placeholder="How can we help?" className={styles.field} />
          </div>
          <div className={styles.summary}>
            <p className={styles.total}>
              <span>Total:</span>
              <span>{formatPrice(total)} GBP</span>
            </p>
            <p className="text-subdued">
              Tax included. <span className="link">Shipping</span> calculated at checkout.
            </p>
            <button type="button" className={`button ${styles.checkout}`} onClick={paymentDisabled}>
              Checkout
            </button>
          </div>
        </div>

        <div className={styles.estimate}>
          <p className={`h4 ${styles.estimateTitle}`}>Estimate shipping</p>
          <form className={styles.estimateForm} onSubmit={(event) => event.preventDefault()}>
            <select className={styles.field} defaultValue="GB" aria-label="Country">
              <option value="GB">United Kingdom</option>
              <option value="FR">France</option>
              <option value="US">United States</option>
            </select>
            <input className={styles.field} placeholder="Zip code" aria-label="Zip code" />
            <button type="submit" className="button">
              Estimate
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
