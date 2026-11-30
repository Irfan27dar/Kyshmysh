import { PageHeader } from "@/components/ui/PageHeader";
import { container } from "@/components/ui/styles";
import { CartView } from "./CartView";

export const metadata = { title: "Your bag", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Bag" }]} title="Your bag" />
      <div className={`${container} py-12`}>
        <CartView />
      </div>
    </>
  );
}
