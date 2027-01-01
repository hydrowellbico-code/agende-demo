"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, InstagramIcon, TiktokIcon } from "./Icons";
import styles from "./Footer.module.css";

const links = [
  { label: "Our Promise", href: "/pages/a-page-of-her-own" },
  { label: "Get In Touch", href: "/pages/contact" },
  { label: "Pre-order Information", href: "/pages/pre-order-information" },
  { label: "Shipping & Returns", href: "/pages/shipping-and-returns" },
  { label: "Returns Portal", href: "/pages/shipping-and-returns" },
  { label: "Privacy Policy", href: "/pages/privacy-policy" },
];

export default function Footer() {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className={`${styles.footer} scheme-bordeaux`}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.blockList}>
          <div className={styles.newsletter}>
            <p className="h6">Mailing list</p>
            <p className="text-subdued">
              Sign up for early access to restock alerts, new products, and exclusive offers.
            </p>
            {subscribed ? (
              <p className={styles.success}>Thanks for signing up!</p>
            ) : (
              <form
                className={styles.form}
                onSubmit={(event) => {
                  event.preventDefault();
                  setSubscribed(true);
                }}
              >
                <div className={styles.control}>
                  <input
                    id="footer-email"
                    className={styles.input}
                    type="email"
                    placeholder="E-mail"
                    autoComplete="email"
                    required
                  />
                  <label htmlFor="footer-email" className={styles.floatingLabel}>
                    E-mail
                  </label>
                </div>
                <div>
                  <button type="submit" className="button">
                    Subscribe
                  </button>
                </div>
              </form>
            )}
          </div>

          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="link-faded">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <ul className={styles.social}>
          <li>
            <a href="#" aria-label="Follow on Instagram">
              <InstagramIcon />
            </a>
          </li>
          <li>
            <a href="#" aria-label="Follow on TikTok">
              <TiktokIcon />
            </a>
          </li>
        </ul>

        <div className={styles.aside}>
          <button type="button" className={`${styles.localization} heading link-faded`}>
            <img src="/agende-demo/img/flag-gb.svg" alt="" width={20} height={15} />
            <span>United Kingdom (GBP £)</span>
            <ChevronDown />
          </button>
          <p className={`${styles.copyright} heading text-subdued`}>© 2027 - AGENDES</p>
        </div>
      </div>
    </footer>
  );
}
