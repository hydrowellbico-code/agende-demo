import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CollectionView from "@/components/CollectionView";
import { collections, getCollection, getCollectionProducts } from "@/lib/products";
import styles from "./page.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return collections.map((collection) => ({ handle: collection.handle }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  return { title: getCollection(handle)?.title };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[handle]">) {
  const { handle } = await params;
  const collection = getCollection(handle);
  if (!collection) notFound();

  return (
    <div className="scheme-cream">
      <section className={styles.banner}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href="/" className="smallcaps link-faded">
                Home
              </Link>
            </li>
            <li>
              <Link href="/collections/all-products" className="smallcaps link-faded">
                Shop
              </Link>
            </li>
            <li>
              <span aria-current="page" className="smallcaps link-faded">
                {collection.title}
              </span>
            </li>
          </ol>
        </nav>
        <div className="container container--xs">
          <h1 className="h1">{collection.title}</h1>
          <p className={styles.description}>{collection.description}</p>
        </div>
      </section>
      <CollectionView products={getCollectionProducts(collection)} />
    </div>
  );
}
