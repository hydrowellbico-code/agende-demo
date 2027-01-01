import catalog from "@/data/catalog.json";

export type Accordion = { title: string; html: string };

export type Product = {
  handle: string;
  title: string;
  type: string;
  price: number;
  images: string[];
  createdAt: string;
  description: string;
  accordions: Accordion[];
  /** Delivery rhythms offered as a subscription, in months (paper refills only). */
  subscriptionMonths?: number[];
};

export type Collection = {
  handle: string;
  title: string;
  description?: string;
  products: string[];
};

export const products: Product[] = catalog.products;
export const collections: Collection[] = [
  ...catalog.collections,
  // Shopify's automatic "all" collection
  { handle: "all", title: "Products", products: catalog.products.map((product) => product.handle) },
];

export const getProduct = (handle: string) => products.find((product) => product.handle === handle);

export const getCollection = (handle: string) =>
  collections.find((collection) => collection.handle === handle);

export const getCollectionProducts = (collection: Collection) =>
  collection.products.map(getProduct).filter((product): product is Product => Boolean(product));

export const formatPrice = (amount: number) => `£${amount}`;

export const productUrl = (handle: string) => `/products/${handle}`;
export const collectionUrl = (handle: string) => `/collections/${handle}`;

export const shopMenu = [
  { label: "The Full Sets", href: collectionUrl("bundles") },
  { label: "Agendas", href: collectionUrl("agendas") },
  { label: "Leather Inserts", href: collectionUrl("leather-inserts") },
  { label: "Paper Refills", href: collectionUrl("paper-inserts") },
  { label: "Charms", href: collectionUrl("charms") },
  { label: "Shop All", href: collectionUrl("all-products") },
];

/** Amount taken off each delivery of a subscription. */
export const SUBSCRIPTION_DISCOUNT = 1;

const pairingCollections = [
  { title: "Agendas", handle: "agendas" },
  { title: "Leather Inserts", handle: "leather-inserts" },
  { title: "Paper Refills", handle: "paper-inserts" },
];

const LEATHER_INSERT_TYPES = ["Pouch Insert", "Whiteboard Insert", "Mirror Insert"];

/** Tabs of the "pair it with" block: every family except the one the product belongs to. */
export const getPairingCollections = ({ type }: Product) =>
  pairingCollections.filter(({ handle }) => {
    if (handle === "agendas") return type !== "Leather Agenda";
    if (handle === "leather-inserts") return !LEATHER_INSERT_TYPES.includes(type);
    return type !== "Paper Inserts";
  });
