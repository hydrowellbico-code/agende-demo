"use client";

import { useSyncExternalStore } from "react";

/**
 * Dispatch dates hard-coded in the captured descriptions, with their distance in days from the capture
 * (1st January 2027). The page shows today + that number of days, the same rule as the Shopify theme.
 */
const DISPATCH_OFFSETS: Record<string, number> = {
  "17TH JANUARY": 16,
  "12TH JANUARY": 11,
};

const DISPATCH_DATE = new RegExp(Object.keys(DISPATCH_OFFSETS).join("|"), "g");

const ordinal = (n: number) => {
  if (n >= 11 && n <= 13) return `${n}th`;
  return `${n}${{ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th"}`;
};

const today = () => new Date().toDateString();

const dispatchDate = (from: string, offsetDays: number) => {
  const date = new Date(from);
  date.setDate(date.getDate() + offsetDays);
  return `${ordinal(date.getDate())} ${date.toLocaleDateString("en-GB", { month: "long" })}`.toUpperCase();
};

const subscribe = () => () => {};

/**
 * Product description with an up-to-date dispatch date. The date depends on the visitor's day, so
 * the pre-rendered HTML only says "PRE-ORDER" and the date is filled in by the browser.
 */
export function usePreorderDescription(html: string) {
  const day = useSyncExternalStore(subscribe, today, () => null);
  return day
    ? html.replace(DISPATCH_DATE, (date) => dispatchDate(day, DISPATCH_OFFSETS[date]))
    : html.replace(/ - EXPECTED DISPATCH DATE ON OR BEFORE [^<]*/g, "");
}
