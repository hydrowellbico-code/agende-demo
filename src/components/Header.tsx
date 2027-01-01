"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { collectionUrl, shopMenu } from "@/lib/products";
import { useCart } from "./CartProvider";
import { AccountIcon, CartIcon, ChevronDown, CloseIcon, MenuIcon } from "./Icons";
import styles from "./Header.module.css";

export default function Header() {
  const { open, count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);

  // Close menus after client-side navigation
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMenuOpen(false);
    setShopOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  // Dropdown opens on hover and closes 250ms after the pointer leaves, like the original
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const openShop = () => {
    clearTimeout(closeTimer.current);
    setShopOpen(true);
  };
  const closeShop = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setShopOpen(false), 250);
  };

  return (
    <header className={`${styles.section} scheme-bordeaux`}>
      <div className={styles.header}>
        <h1 className={styles.logo}>
          <Link href="/">
            <span className="sr-only">AGENDES</span>
            <img src="/agende-demo/img/agendes-logo-creme.png" alt="AGENDES" width={367} height={66} />
          </Link>
        </h1>

        <nav className={styles.primaryNav} aria-label="Primary navigation">
          <button
            type="button"
            className={styles.mobileOnly}
            aria-controls="sidebar-menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <span className="sr-only">Navigation menu</span>
            <MenuIcon className={styles.navIcon} />
          </button>

          <ul className={styles.navList}>
            <li className={styles.navItem}>
              <Link href="/" data-title="Home" className="h6" aria-current={pathname === "/" ? "page" : undefined}>
                Home
              </Link>
            </li>
            <li
              className={styles.navItem}
              onMouseEnter={openShop}
              onMouseLeave={closeShop}
            >
              <Link href={collectionUrl("all-products")} className="h6" aria-expanded={shopOpen}>
                Shop
              </Link>
              <ul className={`${styles.dropdown} ${shopOpen ? styles.dropdownOpen : ""}`}>
                {shopMenu.map((item, index) => (
                  <li key={item.label} style={{ transitionDelay: shopOpen ? `${index * 0.1}s` : "0s" }}>
                    <Link href={item.href} className="link-faded-reverse">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            <li className={styles.navItem}>
              <Link href="/pages/about" data-title="About" className="h6">
                About
              </Link>
            </li>
            <li className={styles.navItem}>
              <Link href="/products/build-your-agenda" data-title="Build" className="h6">
                Build
              </Link>
            </li>
          </ul>
        </nav>

        <nav className={styles.secondaryNav} aria-label="Secondary navigation">
          <button type="button" className={`${styles.localization} heading`}>
            <img src="/agende-demo/img/flag-gb.svg" alt="" width={20} height={15} />
            <span>GBP £</span>
            <ChevronDown className={styles.chevron} />
          </button>
          <button type="button" className={styles.accountButton}>
            <span className="sr-only">Login</span>
            <AccountIcon className={styles.navIcon} />
          </button>
          <button type="button" className={styles.cartButton} onClick={open}>
            <span className="sr-only">Cart</span>
            <CartIcon className={styles.navIcon} />
            <span className={`${styles.cartDot} ${count > 0 ? styles.cartDotVisible : ""}`} />
          </button>
        </nav>
      </div>

      <div
        className={`${styles.overlay} ${menuOpen ? styles.overlayVisible : ""}`}
        onClick={() => setMenuOpen(false)}
      />
      <aside
        id="sidebar-menu"
        className={`${styles.sidebar} scheme-bordeaux ${menuOpen ? styles.sidebarOpen : ""}`}
        aria-hidden={!menuOpen}
      >
        <button type="button" className={styles.sidebarClose} onClick={() => setMenuOpen(false)}>
          <span className="sr-only">Close</span>
          <CloseIcon />
        </button>
        <ul className={styles.sidebarList}>
          <li>
            <Link href="/" className="h6">
              Home
            </Link>
          </li>
          <li>
            <details>
              <summary className="h6">
                Shop <ChevronDown className={styles.chevron} />
              </summary>
              <ul className={styles.sidebarSub}>
                {shopMenu.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="link-faded">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          </li>
          <li>
            <Link href="/pages/about" className="h6">
              About
            </Link>
          </li>
          <li>
            <Link href="/products/build-your-agenda" className="h6">
              Build
            </Link>
          </li>
        </ul>
      </aside>
    </header>
  );
}
