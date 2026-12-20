import Link from "next/link";
import styles from "./Content.module.css";

type EmptyStateProps = {
  title: string;
  children?: React.ReactNode;
  action?: { label: string; href: string };
};

/** Centered empty state used by the cart, search and 404 pages (theme "scheme-1" grey). */
export default function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <section className="scheme-grey">
      <div className={`container container--xs ${styles.emptyState}`}>
        <h1 className="h4">{title}</h1>
        {children}
        {action && (
          <Link href={action.href} className="button">
            {action.label}
          </Link>
        )}
      </div>
    </section>
  );
}
