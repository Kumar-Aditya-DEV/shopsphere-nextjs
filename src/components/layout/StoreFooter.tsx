import Link from "next/link";
import Image from "next/image";

export function StoreFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto w-full max-w-[1480px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          <div className="space-y-3.5">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-lg font-bold text-slate-900 dark:text-white"
            >
              <Image
                src="/images/logo.svg"
                alt="ShopSphere"
                width={34}
                height={34}
                className="rounded-lg"
              />
              <span>ShopSphere</span>
            </Link>
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Thoughtfully curated electronics, fashion, home living, and fitness gear with reliable Cash on Delivery.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Shop
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-base text-slate-600 dark:text-slate-300">
              <li>
                <Link href="/products" className="hover:text-blue-600 dark:hover:text-blue-400">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories/electronics" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/categories/fashion" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Fashion
                </Link>
              </li>
              <li>
                <Link href="/categories/home-living" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Home &amp; Living
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Customer Care
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-base text-slate-600 dark:text-slate-300">
              <li>
                <Link href="/orders" className="hover:text-blue-600 dark:hover:text-blue-400">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Company
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-base text-slate-600 dark:text-slate-300">
              <li>
                <Link href="/about" className="hover:text-blue-600 dark:hover:text-blue-400">
                  About ShopSphere
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Terms &amp; Return Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} ShopSphere Commerce. All rights reserved.</p>
          <p>Cash on Delivery available nationwide &middot; 7-day hassle-free returns</p>
        </div>
      </div>
    </footer>
  );
}
