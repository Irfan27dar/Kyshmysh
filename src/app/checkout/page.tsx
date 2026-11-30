import { PageHeader } from "@/components/ui/PageHeader";
import { container } from "@/components/ui/styles";
import { CheckoutView } from "./CheckoutView";

export const metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Bag", href: "/cart" }, { label: "Checkout" }]} title="Checkout" />
      <div className={`${container} py-12`}>
        <CheckoutView />
      </div>
    </>
  );
}
