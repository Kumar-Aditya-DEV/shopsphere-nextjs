import { requireUser } from "@/lib/auth-helpers";
import { getProductsByIds } from "@/lib/services/product.service";
import { getUserWishlistIds } from "@/lib/services/wishlist.service";
import { WishlistClient } from "@/components/account/WishlistClient";

export default async function WishlistPage() {
  const user = await requireUser("/wishlist");
  const ids = await getUserWishlistIds(user.id);
  const products = await getProductsByIds(ids);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Saved Wishlist</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Products you have saved to revisit or add to your cart.
        </p>
      </div>
      <WishlistClient initialProducts={products} />
    </div>
  );
}
