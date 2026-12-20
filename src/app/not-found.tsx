import EmptyState from "@/components/EmptyState";

export default function NotFound() {
  return (
    <EmptyState title="404" action={{ label: "Continue shopping", href: "/collections/all" }}>
      <p>We could not find the page you were looking for. Please use the navigation or the button below to go back to our website.</p>
    </EmptyState>
  );
}
