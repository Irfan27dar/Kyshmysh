import { PageHeader } from "@/components/ui/PageHeader";
import { container } from "@/components/ui/styles";
import { AccountOverview } from "./AccountOverview";

export const metadata = { title: "My account", robots: { index: false } };

export default function AccountPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Account" }]} kicker="My account" title="Hello there" intro="Your bag, wishlist and recently viewed pieces on this device." />
      <div className={`${container} py-12`}>
        <AccountOverview />
      </div>
    </>
  );
}
