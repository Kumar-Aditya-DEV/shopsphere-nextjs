import mongoose from "mongoose";
import { unstable_cache } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type IProduct } from "@/models/Product";
import { Order } from "@/models/Order";
import { ServiceError } from "@/lib/services/errors";
import type { ProductDTO } from "@/types";
import type { ProductApiInput } from "@/lib/validations/product.schema";

export interface ProductListQuery {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export interface ProductListResult {
  products: ProductDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function escapeSearchText(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) {
    return fallback;
  }
  const result: string[] = [];
  for (const item of value) {
    result.push(String(item));
  }
  return result;
}

function toIsoDate(value: unknown): string {
  if (value) {
    return new Date(String(value)).toISOString();
  }
  return new Date().toISOString();
}

export function serializeProduct(
  document: IProduct | Record<string, unknown>
): ProductDTO {
  const raw = document as unknown as Record<string, unknown>;

  return {
    _id: String(raw._id),
    name: String(raw.name ?? ""),
    description: String(raw.description ?? ""),
    price: Number(raw.price ?? 0),
    stock: Number(raw.stock ?? 0),
    category: String(raw.category ?? ""),
    subCategory: String(raw.subCategory ?? ""),
    brand: String(raw.brand ?? ""),
    images: toStringArray(raw.images, []),
    variants: toStringArray(raw.variants, ["Standard"]),
    rating: Number(raw.rating ?? 0),
    numReviews: Number(raw.numReviews ?? 0),
    isActive: Boolean(raw.isActive ?? true),
    isFeatured: Boolean(raw.isFeatured ?? false),
    createdAt: toIsoDate(raw.createdAt),
    updatedAt: toIsoDate(raw.updatedAt),
  };
}

function serializeProductList(
  documents: Array<IProduct | Record<string, unknown>>
): ProductDTO[] {
  const products: ProductDTO[] = [];
  for (const document of documents) {
    products.push(serializeProduct(document));
  }
  return products;
}

export async function listProducts(
  query: ProductListQuery = {}
): Promise<ProductListResult> {
  await connectToDatabase();

  const requestedPage = Number(query.page) || 1;
  const page = Math.max(1, requestedPage);

  const requestedLimit = Number(query.limit) || 12;
  const limit = Math.min(48, Math.max(1, requestedLimit));
  const skipCount = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (!query.includeInactive) {
    filter.isActive = true;
  }

  if (query.category && query.category.trim() !== "") {
    filter.category = query.category.trim().toLowerCase();
  }

  if (query.subCategory && query.subCategory.trim() !== "") {
    filter.subCategory = query.subCategory.trim().toLowerCase();
  }

  if (query.brand && query.brand.trim() !== "") {
    const cleanBrand = escapeSearchText(query.brand.trim());
    filter.brand = new RegExp(`^${cleanBrand}$`, "i");
  }

  const priceFilter: Record<string, number> = {};
  if (
    typeof query.minPrice === "number" &&
    !Number.isNaN(query.minPrice) &&
    query.minPrice >= 0
  ) {
    priceFilter.$gte = query.minPrice;
  }

  if (
    typeof query.maxPrice === "number" &&
    !Number.isNaN(query.maxPrice) &&
    query.maxPrice > 0
  ) {
    priceFilter.$lte = query.maxPrice;
  }

  if (Object.keys(priceFilter).length > 0) {
    filter.price = priceFilter;
  }

  if (query.search && query.search.trim() !== "") {
    const cleanSearch = escapeSearchText(query.search.trim());
    const searchRegex = new RegExp(cleanSearch, "i");
    filter.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { brand: searchRegex },
      { category: searchRegex },
      { subCategory: searchRegex },
    ];
  }

  let sortOrder: Record<string, 1 | -1> = { createdAt: -1 };
  if (query.sort === "price_asc") {
    sortOrder = { price: 1, createdAt: -1 };
  } else if (query.sort === "price_desc") {
    sortOrder = { price: -1, createdAt: -1 };
  } else if (query.sort === "rating") {
    sortOrder = { rating: -1, numReviews: -1, createdAt: -1 };
  }

  const [matchingDocs, total] = await Promise.all([
    Product.find(filter).sort(sortOrder).skip(skipCount).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    products: serializeProductList(matchingDocs),
    total,
    page,
    limit,
    totalPages,
  };
}

export const getFeaturedProducts = unstable_cache(
  async (limit: number = 4): Promise<ProductDTO[]> => {
    await connectToDatabase();

    let featuredDocs = await Product.find({ isActive: true, isFeatured: true })
      .sort({ updatedAt: -1 })
      .limit(limit)
      .lean();

    if (featuredDocs.length < limit) {
      const alreadyPickedIds = [];
      for (const doc of featuredDocs) {
        alreadyPickedIds.push(doc._id);
      }

      const remainingCount = limit - featuredDocs.length;
      const extraDocs = await Product.find({
        isActive: true,
        _id: { $nin: alreadyPickedIds },
      })
        .sort({ rating: -1, createdAt: -1 })
        .limit(remainingCount)
        .lean();

      featuredDocs = [...featuredDocs, ...extraDocs];
    }

    return serializeProductList(featuredDocs);
  },
  ["featured-products"],
  { tags: ["products"], revalidate: 60 }
);

export const getNewArrivals = unstable_cache(
  async (limit: number = 8): Promise<ProductDTO[]> => {
    await connectToDatabase();
    const productDocs = await Product.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return serializeProductList(productDocs);
  },
  ["new-arrivals"],
  { tags: ["products"], revalidate: 60 }
);

export const getProductFacets = unstable_cache(
  async (): Promise<{
    brands: string[];
    categories: { category: string; subCategories: string[]; count: number }[];
  }> => {
    await connectToDatabase();

    const [rawBrands, categoryRows] = await Promise.all([
      Product.distinct("brand", { isActive: true }),
      Product.aggregate<{ _id: string; subCategories: string[]; count: number }>([
        { $match: { isActive: true } },
        {
          $group: {
            _id: "$category",
            subCategories: { $addToSet: "$subCategory" },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const sortedBrands: string[] = [];
    for (const brandName of rawBrands) {
      if (brandName) {
        sortedBrands.push(brandName);
      }
    }
    sortedBrands.sort((first, second) => first.localeCompare(second));

    const formattedCategories = [];
    for (const row of categoryRows) {
      const cleanSubCategories: string[] = [];
      for (const sub of row.subCategories) {
        if (sub) {
          cleanSubCategories.push(sub);
        }
      }
      cleanSubCategories.sort();

      formattedCategories.push({
        category: row._id,
        subCategories: cleanSubCategories,
        count: row.count,
      });
    }

    return {
      brands: sortedBrands,
      categories: formattedCategories,
    };
  },
  ["product-facets"],
  { tags: ["products"], revalidate: 60 }
);

export async function getProductById(
  id: string,
  options: { includeInactive?: boolean } = {}
): Promise<ProductDTO | null> {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  await connectToDatabase();

  const filter: Record<string, unknown> = { _id: id };
  if (!options.includeInactive) {
    filter.isActive = true;
  }

  const productDoc = await Product.findOne(filter).lean();
  if (!productDoc) {
    return null;
  }

  return serializeProduct(productDoc);
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit: number = 4
): Promise<ProductDTO[]> {
  if (!mongoose.isValidObjectId(productId)) {
    return [];
  }

  await connectToDatabase();

  const relatedDocs = await Product.find({
    _id: { $ne: new mongoose.Types.ObjectId(productId) },
    category: category.toLowerCase(),
    isActive: true,
  })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return serializeProductList(relatedDocs);
}

export async function getActiveProductIdsForStaticParams(
  limit: number = 24
): Promise<string[]> {
  try {
    await connectToDatabase();
    const productDocs = await Product.find({ isActive: true })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(limit)
      .select("_id")
      .lean();

    const ids: string[] = [];
    for (const doc of productDocs) {
      ids.push(String(doc._id));
    }
    return ids;
  } catch {
    return [];
  }
}

export async function getProductsByIds(ids: string[]): Promise<ProductDTO[]> {
  const validIds: string[] = [];
  for (const id of ids) {
    if (mongoose.isValidObjectId(id)) {
      validIds.push(id);
    }
  }

  if (validIds.length === 0) {
    return [];
  }

  await connectToDatabase();
  const productDocs = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  }).lean();

  return serializeProductList(productDocs);
}

export async function createProduct(input: ProductApiInput): Promise<ProductDTO> {
  await connectToDatabase();

  let variants = ["Standard"];
  if (input.variants && input.variants.length > 0) {
    variants = input.variants;
  }

  const createdProduct = await Product.create({
    ...input,
    variants,
  });

  return serializeProduct(createdProduct.toObject());
}

export async function updateProduct(
  id: string,
  input: Partial<ProductApiInput>
): Promise<ProductDTO> {
  if (!mongoose.isValidObjectId(id)) {
    throw new ServiceError("Invalid product ID.", 400);
  }

  await connectToDatabase();

  const updatedProduct = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { returnDocument: "after", runValidators: true }
  ).lean();

  if (!updatedProduct) {
    throw new ServiceError("Product not found.", 404);
  }

  return serializeProduct(updatedProduct);
}

export async function deleteProduct(
  id: string
): Promise<{ deletedType: "soft" | "hard"; product?: ProductDTO }> {
  if (!mongoose.isValidObjectId(id)) {
    throw new ServiceError("Invalid product ID.", 400);
  }

  await connectToDatabase();

  const existingProduct = await Product.findById(id);
  if (!existingProduct) {
    throw new ServiceError("Product not found.", 404);
  }

  // Keep products that appear in past orders so order history never breaks.
  const hasExistingOrders = await Order.exists({
    "items.product": existingProduct._id,
  });

  if (hasExistingOrders) {
    existingProduct.isActive = false;
    await existingProduct.save();
    return {
      deletedType: "soft",
      product: serializeProduct(existingProduct.toObject()),
    };
  }

  await Product.deleteOne({ _id: existingProduct._id });
  return { deletedType: "hard" };
}
