export interface CategoryMeta {
  slug: string;
  name: string;
  description: string;
  subCategories: {
    slug: string;
    name: string;
  }[];
}

export const STORE_CATEGORIES: CategoryMeta[] = [
  {
    slug: "electronics",
    name: "Electronics",
    description: "Smartphones, wireless audio, and precision laptops built for work and play.",
    subCategories: [
      { slug: "mobile", name: "Mobile" },
      { slug: "audio", name: "Audio" },
      { slug: "laptops", name: "Laptops" },
    ],
  },
  {
    slug: "fashion",
    name: "Fashion",
    description: "Everyday footwear, technical outerwear, knitwear, and leather accessories.",
    subCategories: [
      { slug: "footwear", name: "Footwear" },
      { slug: "apparel", name: "Apparel" },
      { slug: "accessories", name: "Accessories" },
    ],
  },
  {
    slug: "home-living",
    name: "Home & Living",
    description: "Architectural task lighting and thoughtful kitchenware for calm spaces.",
    subCategories: [
      { slug: "lighting", name: "Lighting" },
      { slug: "kitchen", name: "Kitchen" },
    ],
  },
  {
    slug: "sports-outdoors",
    name: "Sports & Outdoors",
    description: "Home gym essentials and sustainable gear to keep your routine moving.",
    subCategories: [{ slug: "fitness", name: "Fitness" }],
  },
];

export const FREE_SHIPPING_THRESHOLD = 100;
export const FLAT_SHIPPING_FEE = 10;

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) {
    return 0;
  }
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  return FLAT_SHIPPING_FEE;
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCategoryLabel(slug: string): string {
  for (const category of STORE_CATEGORIES) {
    if (category.slug === slug) {
      return category.name;
    }
    for (const subCategory of category.subCategories) {
      if (subCategory.slug === slug) {
        return subCategory.name;
      }
    }
  }

  const words = slug.split("-");
  const formattedWords: string[] = [];
  for (const word of words) {
    if (word.length > 0) {
      const capitalized = word.charAt(0).toUpperCase() + word.slice(1);
      formattedWords.push(capitalized);
    }
  }
  return formattedWords.join(" ");
}
