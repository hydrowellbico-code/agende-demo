import { GiftIcon } from "./Icons";
import styles from "./ChristmasBanner.module.css";

/** "Order in time for Christmas" strip between the hero text and the product grid of the home page. */
export default function ChristmasBanner() {
  return (
    <section className={`${styles.section} scheme-cream`}>
      <div className="container">
        <div className={styles.banner}>
          <GiftIcon className={styles.icon} />
          <div className={styles.content}>
            <h2 className={styles.heading}>Order in time for Christmas</h2>
            <p className={styles.message}>
              For items in stock, order by Wednesday 16th December for delivery in time for Christmas
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
