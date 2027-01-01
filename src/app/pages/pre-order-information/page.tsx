import type { Metadata } from "next";
import styles from "@/components/Content.module.css";

export const metadata: Metadata = { title: "Pre-order Information" };

export default function PreOrderInformationPage() {
  return (
    <section className={`scheme-cream ${styles.richText} ${styles.bordered}`}>
      <div className="container container--xs prose">
        <p className="h1">Pre-order information</p>
        <p>
          Please note that all pre-order dates are estimated dispatch dates, not delivery dates. Please allow additional
          time for shipping in accordance with your selected delivery method.
          <br />
          <br />
          We factor additional days into our estimated dispatch dates to account for any unforeseen circumstances, with
          the hope of dispatching your order sooner wherever possible.
          <br />
          <br />
          Whilst we make every effort to meet our estimated dispatch dates, occasional delays may occur. Should there be
          any changes to your estimated dispatch date, we will notify you via the email address provided at checkout.
          <br />
          <br />
          Thank you for your patience and continued support of AGENDES.
        </p>
      </div>
    </section>
  );
}
