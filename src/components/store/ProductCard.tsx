import Link from "next/link";
import Image from "next/image";
import { formatCategoryLabel, formatPrice } from "@/lib/constants";
import { RatingStars } from "@/components/ui/RatingStars";
import { WishlistButton } from "@/components/store/WishlistButton";
import type { ProductDTO } from "@/types";

export function ProductCard({ product }: { product: ProductDTO }) {
  const imageSrc = product.images[0] || "/images/placeholder-product.svg";
  const outOfStock = product.stock <= 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div className="relative aspect-[5/4] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <Link href={`/products/${product._id}`} className="relative block h-full w-full">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="absolute right-3.5 top-3.5 z-10">
          <WishlistButton productId={product._id} productName={product.name} />
        </div>

        {outOfStock ? (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-slate-900/90 px-3.5 py-1 text-xs font-semibold text-white">
            Out of Stock
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-amber-500 px-3.5 py-1 text-xs font-semibold text-white">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">
          <span className="truncate font-semibold text-blue-600 dark:text-blue-400">
            {product.brand}
          </span>
          <span className="shrink-0">{formatCategoryLabel(product.subCategory)}</span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-2 line-clamp-2 min-h-[3.25rem] text-lg sm:text-xl font-semibold leading-snug text-slate-900 transition-colors hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
        >
          {product.name}
        </Link>

        <div className="mt-3">
          <RatingStars rating={product.rating} numReviews={product.numReviews} />
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {formatPrice(product.price)}
          </span>
          <Link
            href={`/products/${product._id}`}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm sm:text-base font-semibold text-white transition-colors hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
