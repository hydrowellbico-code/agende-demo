import { getProduct, type Product } from "./products";

type SwatchGroup = { label: string; options: [name: string, handle: string][] };

export type Swatches = { label: string; options: { name: string; handle: string; image: string }[] };

/** Products linked to each other by the thumbnails of the product page, in the order of the original. */
const groups: SwatchGroup[] = [
  {
    label: "Colour",
    options: [
      ["Bordeaux", "the-agenda-bordeaux-leather"],
      ["Navy", "the-agenda-navy-leather"],
      ["Noir", "the-agenda-black-leather"],
      ["Chocolate Suede", "the-agenda-chocolate-suede-launch-edition"],
      ["Tan", "the-agenda-tan-leather"],
    ],
  },
  {
    label: "Colour",
    options: [
      ["Bordeaux", "the-pouch-burgundy-leather"],
      ["Chocolate Suede", "the-pouch-chocolate-suede"],
      ["Navy", "the-pouch-navy-leather"],
      ["Noir", "the-pouch-black-togo-leather"],
      ["Tan", "the-pouch-tan-togo-leather"],
    ],
  },
  {
    label: "Colour",
    options: [
      ["Bordeaux", "the-whiteboard-burgundy-leather"],
      ["Chocolate Suede", "the-whiteboard-chocolate-suede"],
      ["Navy", "the-whiteboard-navy-leather"],
      ["Noir", "the-whiteboard-black-leather"],
      ["Tan", "the-whiteboard-tan-leather"],
    ],
  },
  {
    label: "Colour",
    options: [
      ["Bordeaux", "the-mirror-burgundy-leather"],
      ["Chocolate Suede", "the-mirror-chocolate-suede"],
      ["Navy", "the-mirror-navy-togo-leather"],
      ["Noir", "the-mirror-black-leather"],
      ["Tan", "the-mirror-tan-leather"],
    ],
  },
  {
    label: "Colour",
    options: [
      ["Bordeaux", "the-bordeaux-set"],
      ["Chocolate Suede", "the-chocolate-suede-set-launch-edition"],
      ["Navy", "the-navy-set"],
      ["Noir", "the-noir-set"],
      ["Tan", "the-tan-set"],
    ],
  },
  {
    label: "Design",
    options: [
      ["Daily Manifesting & Affirmations", "daily-manifesting-affirmations-a5-insert"],
      ["Lined", "lined-pages-a5-agenda-insert"],
      ["Plain", "plain-pages"],
      ["Saving The Pennies Workbook: Isobel’s Method", "saving-the-pennies-isobel-s-method-a5-money-planner-pack"],
      ["Daily Planner", "the-daily-planner-a5-day-to-a-page-insert"],
      ["To-Do List", "the-to-do-list-a5-agenda-insert"],
      ["Weekly Planner", "the-weekly-planner-a5-week-to-view-insert"],
      ["Year Planner", "the-year-planner-a5-insert"],
      ["The Manifesting Pack", "the-manifesting-pack-a5-goal-setting-insert-pack"],
    ],
  },
];

export const getSwatches = (product: Product): Swatches | null => {
  const group = groups.find(({ options }) => options.some(([, handle]) => handle === product.handle));
  if (!group) return null;
  return {
    label: group.label,
    options: group.options.map(([name, handle]) => ({ name, handle, image: getProduct(handle)!.images[0] })),
  };
};
