import { getProduct, type Product } from "./products";

/** One step of the "Build Your Agenda" bundle builder (Foxsell Mix & Match on the original store). */
export type BuildStep = {
  title: string;
  /** Required steps must have exactly `max` items before moving on. */
  required: boolean;
  /** Maximum number of items in the step; `null` means unlimited (with quantities). */
  max: number | null;
  products: Product[];
};

export const BUILD_HANDLE = "build-your-agenda";

const step = (title: string, required: boolean, max: number | null, handles: string[]): BuildStep => ({
  title,
  required,
  max,
  products: handles.map((handle) => getProduct(handle)).filter((product): product is Product => Boolean(product)),
});

// Same order as the live builder
export const buildSteps: BuildStep[] = [
  step("Choose your agenda", true, 1, [
    "the-agenda-bordeaux-leather",
    "the-agenda-black-leather",
    "the-agenda-chocolate-suede-launch-edition",
    "the-agenda-navy-leather",
    "the-agenda-tan-leather",
  ]),
  step("Choose your pouch", false, 1, [
    "the-pouch-burgundy-leather",
    "the-pouch-chocolate-suede",
    "the-pouch-navy-leather",
    "the-pouch-black-togo-leather",
    "the-pouch-tan-togo-leather",
  ]),
  step("Choose your whiteboard", false, 1, [
    "the-whiteboard-burgundy-leather",
    "the-whiteboard-chocolate-suede",
    "the-whiteboard-navy-leather",
    "the-whiteboard-black-leather",
    "the-whiteboard-tan-leather",
  ]),
  step("Choose your mirror", false, 1, [
    "the-mirror-burgundy-leather",
    "the-mirror-chocolate-suede",
    "the-mirror-navy-togo-leather",
    "the-mirror-black-leather",
    "the-mirror-tan-leather",
  ]),
  step("Choose your inserts", false, null, [
    "daily-manifesting-affirmations-a5-insert",
    "the-daily-planner-a5-day-to-a-page-insert",
    "lined-pages-a5-agenda-insert",
    "plain-pages",
    "saving-the-pennies-isobel-s-method-a5-money-planner-pack",
    "the-manifesting-pack-a5-goal-setting-insert-pack",
    "the-to-do-list-a5-agenda-insert",
    "the-weekly-planner-a5-week-to-view-insert",
    "the-year-planner-a5-insert",
  ]),
];

/** Rule shown under each step title, worded like the original. */
export const stepRule = (step: BuildStep) => {
  if (step.required) return `Select ${step.max} item(s)`;
  return step.max === null ? "Optional" : `Optional, select up to ${step.max} item(s)`;
};
