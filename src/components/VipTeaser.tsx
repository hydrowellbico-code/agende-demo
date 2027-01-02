"use client";

import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "./Icons";
import styles from "./VipTeaser.module.css";

const OPEN_DELAY = 2000;
const SEEN_KEY = "vip-popup-seen";
const DISMISSED_KEY = "vip-teaser-dismissed";
const VIP_IMAGE =
  "https://cdn.klaviyomail.com/company/VyCRaY/images/718383d4-2e19-4e82-89e7-7bebee80421e.png";

type Step = "intro" | "email" | "done";

// Storage can be unavailable (private mode): the pop-up then simply comes back on the next page.
const hasFlag = (key: string) => {
  try {
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
};

const setFlag = (key: string) => {
  try {
    window.sessionStorage.setItem(key, "1");
  } catch {}
};

/** VIP pop-up: opens by itself once per session, then stays reachable from the corner button. */
export default function VipTeaser() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [teaserVisible, setTeaserVisible] = useState(false);
  const [step, setStep] = useState<Step>("intro");

  const open = () => {
    setTeaserVisible(false);
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    const seen = hasFlag(SEEN_KEY);
    const timer = window.setTimeout(
      () => {
        if (!seen) {
          dialogRef.current?.showModal();
        } else if (!hasFlag(DISMISSED_KEY)) {
          setTeaserVisible(true);
        }
      },
      seen ? 0 : OPEN_DELAY,
    );
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      {teaserVisible && (
        <div className={styles.teaser}>
          <button type="button" className={styles.label} onClick={open}>
            Get VIP access
          </button>
          <button
            type="button"
            className={styles.dismiss}
            onClick={() => {
              setFlag(DISMISSED_KEY);
              setTeaserVisible(false);
            }}
          >
            <span className="sr-only">Close</span>
            <CloseIcon />
          </button>
        </div>
      )}

      <dialog
        ref={dialogRef}
        className={styles.modal}
        aria-labelledby="vip-title"
        onClose={() => {
          setFlag(SEEN_KEY);
          setTeaserVisible(step !== "done");
        }}
        onClick={(event) => event.target === event.currentTarget && close()}
      >
        <div className={styles.inner}>
          <button type="button" className={styles.close} onClick={close}>
            <span className="sr-only">Close</span>
            <CloseIcon />
          </button>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={VIP_IMAGE} alt="" className={styles.image} />

          <div className={styles.content}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/agende-demo/img/agendes-logo-bordeaux.png"
              alt="AGENDES"
              width={367}
              height={66}
              className={styles.logo}
            />
            <h2 id="vip-title" className={styles.title}>
              Get VIP access
            </h2>

            {step === "intro" && (
              <>
                <p className={styles.text}>
                  Be the first to know about restocks, new products and exclusive offers.
                </p>
                <button type="button" className={styles.cta} onClick={() => setStep("email")}>
                  Claim now
                </button>
                <button type="button" className={styles.decline} onClick={close}>
                  Leave me in the queue
                </button>
              </>
            )}

            {/* Demo: the address is not sent anywhere. */}
            {step === "email" && (
              <form
                className={styles.form}
                onSubmit={(event) => {
                  event.preventDefault();
                  setStep("done");
                }}
              >
                <input
                  type="email"
                  className={styles.input}
                  placeholder="Your email address"
                  aria-label="Your email address"
                  autoComplete="email"
                  autoFocus
                  required
                />
                <button type="submit" className={styles.cta}>
                  Continue
                </button>
              </form>
            )}

            {step === "done" && (
              <p className={styles.text} role="status">
                You&apos;re on the list. We&apos;ll be in touch soon.
              </p>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
