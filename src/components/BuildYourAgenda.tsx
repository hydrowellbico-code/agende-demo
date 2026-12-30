"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BUILD_HANDLE, buildSteps, stepRule } from "@/lib/build";
import { formatPrice, type Product } from "@/lib/products";
import { usePreorderDescription } from "@/lib/preorder";
import { useCart } from "./CartProvider";
import { CloseIcon } from "./Icons";
import styles from "./BuildYourAgenda.module.css";

/** Quantities picked in each step, keyed by product handle. */
type Selection = Record<string, number>[];

const lastStep = buildSteps.length - 1;

const MinusIcon = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M0 6h12" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const PlusIcon = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const ChevronLeft = () => (
  <svg viewBox="0 0 8 12" aria-hidden="true">
    <path d="M6.5 1 1.5 6l5 5" stroke="currentColor" strokeWidth="1.5" fill="none" />
  </svg>
);

const ChevronRight = () => (
  <svg viewBox="0 0 8 12" aria-hidden="true">
    <path d="m1.5 1 5 5-5 5" stroke="currentColor" strokeWidth="1.5" fill="none" />
  </svg>
);

const ChevronUp = () => (
  <svg viewBox="0 0 12 8" aria-hidden="true">
    <path d="m1 6.5 5-5 5 5" stroke="currentColor" strokeWidth="1.5" fill="none" />
  </svg>
);

const TrashIcon = () => (
  <svg viewBox="0 0 16 18" aria-hidden="true">
    <path
      d="M1 4h14M5.5 4V2h5v2M3 4l.8 12.2a1 1 0 0 0 1 .8h6.4a1 1 0 0 0 1-.8L13 4M6.5 7.5v6M9.5 7.5v6"
      stroke="currentColor"
      strokeWidth="1.3"
      fill="none"
    />
  </svg>
);

/** Add button, or a "− n +" stepper once the product is in the build. */
function QuantityControl({
  product,
  quantity,
  canAdd,
  onChange,
}: {
  product: Product;
  quantity: number;
  canAdd: boolean;
  onChange: (quantity: number) => void;
}) {
  if (quantity === 0) {
    return (
      <button
        type="button"
        className={styles.addButton}
        aria-label={`Add ${product.title}`}
        disabled={!canAdd}
        onClick={() => onChange(1)}
      >
        Add
      </button>
    );
  }

  return (
    <div className={styles.stepper}>
      <button type="button" onClick={() => onChange(quantity - 1)}>
        <span className="sr-only">Remove {product.title}</span>
        <MinusIcon />
      </button>
      <span>{quantity}</span>
      <button type="button" disabled={!canAdd} onClick={() => onChange(quantity + 1)}>
        <span className="sr-only">Add {product.title}</span>
        <PlusIcon />
      </button>
    </div>
  );
}

export default function BuildYourAgenda() {
  const router = useRouter();
  const { addBundle } = useCart();
  const [current, setCurrent] = useState(0);
  const [selection, setSelection] = useState<Selection>(() => buildSteps.map(() => ({})));
  const [modalProduct, setModalProduct] = useState<{ product: Product; step: number } | null>(null);
  const modalDescription = usePreorderDescription(modalProduct?.product.description ?? "");
  const [modalImage, setModalImage] = useState(0);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const stepCount = (index: number) => Object.values(selection[index]).reduce((sum, quantity) => sum + quantity, 0);
  const canAddTo = (index: number) => {
    const max = buildSteps[index].max;
    return max === null || stepCount(index) < max;
  };

  const items = buildSteps.flatMap((step, index) =>
    step.products
      .filter((product) => selection[index][product.handle])
      .map((product) => ({ product, quantity: selection[index][product.handle], step: index })),
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
  const requiredDone = buildSteps.every((step, index) => !step.required || stepCount(index) === step.max);

  const setQuantity = (index: number, product: Product, quantity: number) => {
    const step = buildSteps[index];
    const otherItems = stepCount(index) - (selection[index][product.handle] ?? 0);
    const clamped = Math.max(0, step.max === null ? quantity : Math.min(quantity, step.max - otherItems));
    setSelection((previous) =>
      previous.map((picked, stepIndex) => {
        if (stepIndex !== index) return picked;
        const next = { ...picked };
        if (clamped === 0) delete next[product.handle];
        else next[product.handle] = clamped;
        return next;
      }),
    );
    // A step that is now full moves straight on to the next one, like the original
    if (step.max !== null && otherItems + clamped === step.max && clamped > (selection[index][product.handle] ?? 0)) {
      if (index < lastStep) goTo(index + 1);
      setModalProduct(null);
    }
  };

  const goTo = (index: number) => {
    setCurrent(index);
    setSummaryOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addToCart = () => {
    const first = items[0].product;
    addBundle(
      {
        handle: BUILD_HANDLE,
        title: "Build Your Agenda",
        type: "Bundle",
        price: total,
        images: [first.images[0]],
        createdAt: new Date().toISOString(),
        description: "",
        accordions: [],
      },
      items.map((item) => ({ title: item.product.title, quantity: item.quantity })),
      { openDrawer: false },
    );
    router.push("/cart");
  };

  // Product drawer: Escape closes it, page scroll is locked while open.
  // The lock goes on <html>: overflow on <body> would turn it into the scroller and unstick the header.
  useEffect(() => {
    if (!modalProduct) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setModalProduct(null);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [modalProduct]);

  const openModal = (product: Product, step: number) => {
    setModalImage(0);
    setModalProduct({ product, step });
  };

  const step = buildSteps[current];
  const currentHasItems = stepCount(current) > 0;

  let primary: { label: React.ReactNode; disabled: boolean; onClick: () => void };
  if (current === lastStep) {
    primary = { label: `Add to cart - ${formatPrice(total)}`, disabled: !requiredDone, onClick: addToCart };
  } else if (step.required && stepCount(current) < (step.max ?? 1)) {
    primary = { label: <>Next <ChevronRight /></>, disabled: true, onClick: () => goTo(current + 1) };
  } else {
    primary = {
      label: <>{currentHasItems ? "Next" : "Skip"} <ChevronRight /></>,
      disabled: false,
      onClick: () => goTo(current + 1),
    };
  }

  const progress = (
    <div className={styles.progress}>
      <p className={styles.progressLabel}>
        Step {current + 1} of {buildSteps.length}
      </p>
      <div className={styles.bars}>
        {buildSteps.map((_, index) => (
          <span key={index} className={`${styles.track} ${index <= current ? styles.trackDone : ""}`} />
        ))}
      </div>
    </div>
  );

  return (
    <section className={styles.section}>
      <h1 className={`h2 ${styles.pageTitle}`}>Build your dream Agenda</h1>

      <div className={styles.container}>
        <div className={styles.step} key={current}>
          <div className={styles.stepHeader}>
            <p className={styles.stepTitle}>Step {current + 1}</p>
            <p className={styles.stepRule}>{stepRule(step)}</p>
            <p className={styles.stepDescription}>{step.title}</p>
          </div>

          <ul className={styles.grid}>
            {step.products.map((product, index) => {
              const quantity = selection[current][product.handle] ?? 0;
              return (
                <li
                  key={product.handle}
                  className={`${styles.card} ${quantity > 0 ? styles.cardSelected : ""}`}
                  style={{ animationDelay: `${Math.min(40 + index * 45, 260)}ms` }}
                >
                  <button
                    type="button"
                    className={styles.cardMedia}
                    aria-haspopup="dialog"
                    aria-label={product.title}
                    onClick={() => openModal(product, current)}
                  >
                    <img src={product.images[0]} alt="" width={600} height={750} loading="lazy" />
                  </button>
                  <div className={styles.cardInfo}>
                    <p className={styles.cardTitle}>{product.title}</p>
                    <p className={styles.cardPrice}>{formatPrice(product.price)}</p>
                    <div className={styles.cardAction}>
                      <QuantityControl
                        product={product}
                        quantity={quantity}
                        canAdd={canAddTo(current)}
                        onChange={(next) => setQuantity(current, product, next)}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={styles.summaryWrapper}>
          <div className={`${styles.overlay} ${summaryOpen ? styles.overlayVisible : ""}`} onClick={() => setSummaryOpen(false)} />
          <aside className={`${styles.summary} ${summaryOpen ? styles.summaryOpen : ""}`} aria-label="My Agenda">
            <div className={styles.summaryHeader}>
              <button
                type="button"
                className={styles.summaryTitle}
                aria-expanded={summaryOpen}
                onClick={() => setSummaryOpen((open) => !open)}
              >
                My Agenda ({itemCount})
                <span className={styles.toggleIcon}>
                  <ChevronUp />
                </span>
              </button>
              <span className={styles.summaryPrice}>{formatPrice(total)}</span>
            </div>

            {progress}

            <div className={styles.summarySteps}>
              {buildSteps.map((buildStep, index) => {
                const stepItems = items.filter((item) => item.step === index);
                return (
                  <div key={buildStep.title} className={styles.summaryStep}>
                    <p className={styles.summaryStepTitle}>Step {index + 1}</p>
                    {stepItems.length === 0 ? (
                      <div className={styles.emptyStep}>
                        <button type="button" className={styles.emptyStepAdd} onClick={() => goTo(index)}>
                          <span className="sr-only">Go to step {index + 1}</span>
                          <PlusIcon />
                        </button>
                        <p className={styles.emptyStepText}>{stepRule(buildStep)}</p>
                      </div>
                    ) : (
                      <ul className={styles.summaryItems}>
                        {stepItems.map(({ product, quantity }) => (
                          <li key={product.handle} className={styles.summaryItem}>
                            <img src={product.images[0]} alt="" width={60} height={75} />
                            <div className={styles.summaryItemInfo}>
                              <p className={styles.summaryItemTitle}>{product.title}</p>
                              <p>{formatPrice(product.price)}</p>
                            </div>
                            <span className={styles.summaryQuantity}>× {quantity}</span>
                            <button
                              type="button"
                              className={styles.summaryDelete}
                              onClick={() => setQuantity(index, product, 0)}
                            >
                              <span className="sr-only">Remove {product.title}</span>
                              <TrashIcon />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            <div className={styles.navigation}>
              <button type="button" className={styles.back} disabled={current === 0} onClick={() => goTo(current - 1)}>
                <ChevronLeft /> Back
              </button>
              <button type="button" className={styles.primary} disabled={primary.disabled} onClick={primary.onClick}>
                {primary.label}
              </button>
            </div>
          </aside>
        </div>
      </div>

      <div
        className={`${styles.modalOverlay} ${modalProduct ? styles.modalOverlayVisible : ""}`}
        onClick={() => setModalProduct(null)}
      />
      <div
        className={`${styles.modal} ${modalProduct ? styles.modalOpen : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={modalProduct?.product.title}
        aria-hidden={!modalProduct}
      >
        <button type="button" className={styles.modalClose} onClick={() => setModalProduct(null)}>
          Close <CloseIcon />
        </button>
        {modalProduct && (
          <div className={styles.modalContent}>
            <div className={styles.modalMedia}>
              <img
                src={modalProduct.product.images[modalImage]}
                alt={modalProduct.product.title}
                width={1200}
                height={1500}
              />
            </div>
            {modalProduct.product.images.length > 1 && (
              <div className={styles.thumbnails}>
                {modalProduct.product.images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    className={`${styles.thumbnail} ${index === modalImage ? styles.thumbnailActive : ""}`}
                    onClick={() => setModalImage(index)}
                  >
                    <span className="sr-only">Show image {index + 1}</span>
                    <img src={image} alt="" width={120} height={150} />
                  </button>
                ))}
              </div>
            )}
            <p className={styles.modalTitle}>{modalProduct.product.title}</p>
            <p className={styles.modalPrice}>{formatPrice(modalProduct.product.price)}</p>
            <div className={`prose ${styles.modalDescription}`} dangerouslySetInnerHTML={{ __html: modalDescription }} />
            <div className={styles.modalAction}>
              <QuantityControl
                product={modalProduct.product}
                quantity={selection[modalProduct.step][modalProduct.product.handle] ?? 0}
                canAdd={canAddTo(modalProduct.step)}
                onChange={(next) => setQuantity(modalProduct.step, modalProduct.product, next)}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
