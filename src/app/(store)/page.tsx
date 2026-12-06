import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Layers,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { STORE_CATEGORIES, formatPrice } from "@/lib/constants";
import { getFeaturedProducts, getNewArrivals } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const [featuredProducts, newArrivals] = await Promise.all([
    getFeaturedProducts(4),
    getNewArrivals(8),
  ]);

  const spotlight = featuredProducts[0] ?? newArrivals[0];

  return (
    <div className="space-y-16 pb-16">
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(37,99,235,0.4),_transparent_55%)]" />
        <div className="relative mx-auto w-full max-w-[1480px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/15 px-4 py-1.5 text-sm font-semibold uppercase tracking-wider text-blue-200">
                <Sparkles className="h-4 w-4" />
                Season 2026 Collection
              </span>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Everyday essentials, engineered for longevity.
              </h1>
              <p className="max-w-2xl text-lg leading-relaxed text-slate-300">
                Explore curated electronics, tailored outerwear, architectural lighting, and studio-grade fitness gear. Pay seamlessly with Cash on Delivery.
              </p>
              <div className="flex flex-col gap-3.5 pt-1 sm:flex-row sm:flex-wrap">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-4 text-base font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
                >
                  Shop All Products
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-7 py-4 text-base font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  <Layers className="h-5 w-5" />
                  Browse Categories
                </Link>
              </div>
            </div>

            {spotlight && (
              <div className="lg:col-span-5">
                <Link
                  href={`/products/${spotlight._id}`}
                  className="group block overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-800/60 p-5 backdrop-blur-sm transition-all hover:border-blue-400/60 hover:bg-slate-800/90"
                >
                  <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-slate-900">
                    <Image
                      src={spotlight.images[0] || "/images/placeholder-product.svg"}
                      alt={spotlight.name}
                      fill
                      priority
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-blue-600/95 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                      Spotlight Pick
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 px-1">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold uppercase tracking-wider text-blue-300">
                        {spotlight.brand}
                      </p>
                      <p className="truncate text-lg font-bold text-white">
                        {spotlight.name}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-xl bg-white/10 px-4 py-2 text-base font-bold text-white">
                      {formatPrice(spotlight.price)}
                    </span>
                  </div>
                </Link>
              </div>
            )}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-800 pt-7 sm:grid-cols-3">
            <div className="flex items-center gap-3 text-base text-slate-300">
              <Truck className="h-5 w-5 shrink-0 text-blue-400" />
              <span>Free shipping on orders $100+</span>
            </div>
            <div className="flex items-center gap-3 text-base text-slate-300">
              <ShieldCheck className="h-5 w-5 shrink-0 text-blue-400" />
              <span>Cash on Delivery on every order</span>
            </div>
            <div className="flex items-center gap-3 text-base text-slate-300">
              <RotateCcw className="h-5 w-5 shrink-0 text-blue-400" />
              <span>7-day verified return guarantee</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Shop by Category
            </h2>
            <p className="mt-1.5 text-base text-slate-600 dark:text-slate-300">
              Jump directly into a department or subcategory.
            </p>
          </div>
          <Link
            href="/categories"
            className="text-base font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            All Categories &rarr;
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STORE_CATEGORIES.map((category) => (
            <div
              key={category.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-blue-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
            >
              <div>
                <Link
                  href={`/categories/${category.slug}`}
                  className="text-xl font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                >
                  {category.name}
                </Link>
                <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
                  {category.description}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {category.subCategories.map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/categories/${category.slug}/${sub.slug}`}
                    className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-blue-950/60 dark:hover:text-blue-300"
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Featured Picks
            </h2>
            <p className="mt-1.5 text-base text-slate-600 dark:text-slate-300">
              Handpicked customer favorites across our catalog.
            </p>
          </div>
          <Link
            href="/products?sort=rating"
            className="text-base font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            Top Rated &rarr;
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              New Arrivals
            </h2>
            <p className="mt-1.5 text-base text-slate-600 dark:text-slate-300">
              Freshly added products ready for immediate dispatch.
            </p>
          </div>
          <Link
            href="/products"
            className="text-base font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            View All &rarr;
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
