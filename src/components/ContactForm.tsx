"use client";

import { useState } from "react";
import styles from "./ContactForm.module.css";

const Field = ({ id, label, type = "text", multiline = false }: { id: string; label: string; type?: string; multiline?: boolean }) => (
  <div className={styles.control}>
    {multiline ? (
      <textarea id={id} name={id} className={styles.input} placeholder={label} rows={4} required />
    ) : (
      <input id={id} name={id} type={type} className={styles.input} placeholder={label} required />
    )}
    <label htmlFor={id} className={styles.floatingLabel}>
      {label}
    </label>
  </div>
);

export default function ContactForm() {
  const [sent, setSent] = useState(false);

  return (
    <section className={`scheme-cream ${styles.section}`}>
      <div className={`container container--xs ${styles.stack}`}>
        <div className={`prose ${styles.intro}`}>
          <h2 className="h1">GET IN TOUCH</h2>
          <p>
            Have a question or want to work with us? Get in touch with the AGENDES team using the form below and
            we’ll get back to you as soon as possible.
          </p>
        </div>

        {sent ? (
          <p className={styles.success}>Thanks for contacting us. We’ll get back to you as soon as possible.</p>
        ) : (
          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
          >
            <div className={styles.fieldset}>
              <div className={styles.row}>
                <Field id="contact-name" label="Name" />
                <Field id="contact-email" label="E-mail" type="email" />
              </div>
              <Field id="contact-body" label="Message" multiline />
            </div>
            <button type="submit" className={`button ${styles.submit}`}>
              Send message
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
