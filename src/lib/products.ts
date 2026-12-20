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
};

export type Collection = {
  handle: string;
  title: string;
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
  { label: "Shop All", href: collectionUrl("all-products") },
];

/** Collections shown as tabs in the "pair it with" block of product pages. */
export const pairingCollections = [
  { title: "Agendas", handle: "agendas" },
  { title: "Leather Inserts", handle: "leather-inserts" },
  { title: "Paper Refills", handle: "paper-inserts" },
];
