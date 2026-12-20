"use client";

import { useState } from "react";
import { CloseIcon } from "./Icons";
import styles from "./VipTeaser.module.css";

export default function VipTeaser() {
  const [dismissed, setDismissed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <>
      {!dismissed && (
        <div className={styles.teaser}>
          <button type="button" className={styles.label} onClick={() => setModalOpen(true)}>
            Get VIP access
          </button>
          <button type="button" className={styles.dismiss} onClick={() => setDismissed(true)}>
            <span className="sr-only">Close</span>
            <CloseIcon />
          </button>
        </div>
      )}

      {modalOpen && (
        <div className={styles.backdrop} onClick={() => setModalOpen(false)}>
          <div
            className={`${styles.modal} scheme-bordeaux`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="vip-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" className={styles.modalClose} onClick={() => setModalOpen(false)}>
              <span className="sr-only">Close</span>
              <CloseIcon />
            </button>
            <p id="vip-title" className={styles.modalTitle}>
              Get VIP access
            </p>
            {done ? (
              <p className={styles.modalText}>You&apos;re on the list. We&apos;ll be in touch soon.</p>
            ) : (
              <>
                <p className={styles.modalText}>
                  Join the wait list for first access to restocks and new releases.
                </p>
                <form
                  className={styles.modalForm}
                  onSubmit={(event) => {
                    event.preventDefault();
                    setDone(true);
                  }}
                >
                  <input type="email" placeholder="E-mail" required className={styles.modalInput} />
                  <button type="submit" className="button">
                    Join the wait list
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
