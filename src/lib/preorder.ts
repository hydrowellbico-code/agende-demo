"use client";

import { useSyncExternalStore } from "react";

/** Same rule as the Shopify theme (`preorder_offset_days`): dispatch date = today + 16 days. */
const PREORDER_OFFSET_DAYS = 16;
/** Hard-coded date present in the captured product descriptions. */
const CATALOG_DATE = "5th October";

const ordinal = (n: number) => {
  if (n >= 11 && n <= 13) return `${n}th`;
  return `${n}${{ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th"}`;
};

const shippingDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + PREORDER_OFFSET_DAYS);
  return `${ordinal(date.getDate())} ${date.toLocaleDateString("en-GB", { month: "long" })}`;
};

const subscribe = () => () => {};

/**
 * Product description with an up-to-date shipping date. The date depends on the visitor's day, so
 * the pre-rendered HTML only says "Pre-order" and the date is filled in by the browser.
 */
export function usePreorderDescription(html: string) {
  const date = useSyncExternalStore(subscribe, shippingDate, () => null);
  return date ? html.replaceAll(CATALOG_DATE, date) : html.replaceAll(` - Shipped before ${CATALOG_DATE}`, "");
}
