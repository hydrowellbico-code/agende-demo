"use client";

import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "./Icons";
import styles from "./ProductGallery.module.css";

const Chevron = ({ direction }: { direction: "left" | "right" }) => (
  <svg viewBox="0 0 8 12" fill="none" aria-hidden="true">
    <path d={direction === "left" ? "M7 1 2 6l5 5" : "m1 1 5 5-5 5"} stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export default function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const mediaRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Track which image is in view (horizontal carousel on mobile, vertical stack on desktop)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        });
      },
      { threshold: 0.5 },
    );
    mediaRefs.current.forEach((element) => element && observer.observe(element));
    return () => observer.disconnect();
  }, [images]);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
      if (event.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % images.length));
      if (event.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i - 1 + images.length) % images.length));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, images.length]);

  const goTo = (index: number) => {
    const target = mediaRefs.current[index];
    if (!target) return;
    if (window.matchMedia("(min-width: 1000px)").matches) {
      target.scrollIntoView({ block: "start", behavior: "smooth" });
    } else {
      listRef.current?.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
    }
  };

  const isDesktop = () => window.matchMedia("(min-width: 1000px)").matches;

  return (
    <div className={styles.gallery}>
      <button type="button" className={`circle-button ${styles.zoomButton}`} onClick={() => setLightbox(active)}>
        <span className="sr-only">Zoom picture</span>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.4" />
          <path d="m11.5 11.5 4 4M7 4.5v5M4.5 7h5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>

      <div className={styles.carousel} ref={listRef}>
        {images.map((src, index) => (
          <div
            key={src}
            ref={(element) => {
              mediaRefs.current[index] = element;
            }}
            data-index={index}
            className={styles.media}
            role="group"
            aria-label={`Item ${index + 1} of ${images.length}`}
            onClick={() => isDesktop() && setLightbox(index)}
          >
            <img
              src={src}
              alt={index === 0 ? title : ""}
              width={1200}
              height={1500}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : undefined}
              draggable={false}
            />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <>
          <div className={styles.thumbnails}>
            {images.map((src, index) => (
              <button
                key={src}
                type="button"
                className={styles.thumbnail}
                aria-current={active === index}
                aria-label={`Go to item ${index + 1}`}
                onClick={() => goTo(index)}
              >
                <img src={src} alt="" width={120} height={150} />
              </button>
            ))}
          </div>

          <div className={styles.dots}>
            {images.map((src, index) => (
              <button key={src} type="button" aria-current={active === index} onClick={() => goTo(index)}>
                <span className="sr-only">Go to item {index + 1}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {lightbox !== null && (
        <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label="Zoomed picture">
          <img src={images[lightbox]} alt="" onClick={() => setLightbox(null)} />
          <div className={styles.lightboxBar}>
            <button
              type="button"
              className="circle-button"
              onClick={() => setLightbox((lightbox - 1 + images.length) % images.length)}
            >
              <span className="sr-only">Previous</span>
              <Chevron direction="left" />
            </button>
            <button type="button" className={`circle-button ${styles.lightboxClose}`} onClick={() => setLightbox(null)}>
              <span className="sr-only">Close gallery</span>
              <CloseIcon />
            </button>
            <button type="button" className="circle-button" onClick={() => setLightbox((lightbox + 1) % images.length)}>
              <span className="sr-only">Next</span>
              <Chevron direction="right" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
