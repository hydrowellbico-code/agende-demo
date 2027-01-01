import type { Metadata } from "next";
import Link from "next/link";
import { collectionUrl } from "@/lib/products";
import styles from "./list.module.css";

export const metadata: Metadata = { title: "Collections" };

const cards = [
  { title: "Agendas", handle: "agendas", image: "/agende-demo/img/products/the-agenda-chocolate-suede-launch-edition-1.jpg" },
  { title: "Charms", handle: "charms", image: "/agende-demo/img/products/the-little-bow-1.jpg" },
  { title: "Leather Inserts", handle: "leather-inserts", image: "/agende-demo/img/pages/col-leather.jpg" },
  { title: "Paper Refills", handle: "paper-inserts", image: "/agende-demo/img/pages/col-paper.jpg" },
  { title: "Shop All", handle: "all-products", image: "/agende-demo/img/products/the-agenda-chocolate-suede-launch-edition-1.jpg" },
  { title: "The Full Sets", handle: "bundles", image: "/agende-demo/img/products/the-navy-set-1.jpg" },
];

export default function CollectionsPage() {
  return (
    <section className={`scheme-grey ${styles.section}`}>
      <div className={`container ${styles.stack}`}>
        <h1 className="h2">All collections</h1>
        <div className={styles.list}>
          {cards.map((card) => (
            <Link key={card.handle} href={collectionUrl(card.handle)} className={styles.card}>
              <img src={card.image} alt="" width={1200} height={1500} loading="lazy" />
              <p className={`h3 ${styles.title}`}>{card.title}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
