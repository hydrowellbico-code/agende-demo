import { getCollection, getCollectionProducts } from "@/lib/products";
import ProductCard from "./ProductCard";
import styles from "./ProductGrid.module.css";

export default function ProductGrid() {
  const agendas = getCollectionProducts(getCollection("agendas")!);

  return (
    <section id="shop" className="scheme-cream">
      <div className="section-spacing">
        <div className={`container ${styles.stack}`}>
          <h2 className="h2">Agendas</h2>
          <div className={styles.list}>
            {agendas.map((product, index) => (
              <ProductCard key={product.handle} product={product} index={index} />
            ))}
          </div>
        </div>
      </div>
      {/* Empty "custom liquid" section of the original page, kept for identical spacing */}
      <div className="section-spacing" style={{ paddingTop: 0 }} />
    </section>
  );
}
