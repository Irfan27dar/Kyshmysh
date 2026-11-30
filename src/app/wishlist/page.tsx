import { PageHeader } from "@/components/ui/PageHeader";
import { container } from "@/components/ui/styles";
import { WishlistView } from "./WishlistView";

export const metadata = { title: "Wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Wishlist" }]} kicker="Saved for later" title="Your wishlist" intro="Pieces you’ve saved are kept on this device." />
      <div className={`${container} py-12`}>
        <WishlistView />
      </div>
    </>
  );
}
