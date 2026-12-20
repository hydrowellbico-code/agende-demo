import type { Metadata } from "next";
import { notFound } from "next/navigation";
import pages from "@/data/pages.json";
import styles from "@/components/Content.module.css";

type PageSlug = keyof typeof pages;

const getPage = (slug: string) => (slug in pages ? pages[slug as PageSlug] : undefined);

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/pages/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: getPage(slug)?.title };
}

/** Plain text pages (privacy policy, shipping & returns) — the theme's "main-page" template. */
export default async function TextPage({ params }: PageProps<"/pages/[slug]">) {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) notFound();

  return (
    <section className={`scheme-cream ${styles.page}`}>
      <div className={`container container--xs ${styles.pageStack}`}>
        <h1 className={`h2 ${styles.pageTitle}`}>{page.title}</h1>
        <div className={`prose ${styles.pageBody}`} dangerouslySetInnerHTML={{ __html: page.html }} />
      </div>
    </section>
  );
}
