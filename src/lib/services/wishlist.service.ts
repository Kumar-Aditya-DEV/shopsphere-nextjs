import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Product } from "@/models/Product";

function collectUniqueValidObjectIds(ids: string[]): string[] {
  const uniqueIds: string[] = [];
  for (const id of ids) {
    if (mongoose.isValidObjectId(id) && !uniqueIds.includes(id)) {
      uniqueIds.push(id);
    }
  }
  return uniqueIds;
}

export async function getUserWishlistIds(userId: string): Promise<string[]> {
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }

  await connectToDatabase();

  const user = await User.findById(userId).select("wishlist").lean();
  if (!user || !Array.isArray(user.wishlist) || user.wishlist.length === 0) {
    return [];
  }

  const activeProducts = await Product.find({
    _id: { $in: user.wishlist },
    isActive: true,
  })
    .select("_id")
    .lean();

  const activeIds: string[] = [];
  for (const product of activeProducts) {
    activeIds.push(String(product._id));
  }

  return activeIds;
}

export async function mergeUserWishlistIds(
  userId: string,
  localIds: string[]
): Promise<string[]> {
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }

  await connectToDatabase();

  const user = await User.findById(userId).select("wishlist").lean();
  const savedIds: string[] = [];

  if (user && Array.isArray(user.wishlist)) {
    for (const objectId of user.wishlist) {
      savedIds.push(String(objectId));
    }
  }

  const combinedIds = collectUniqueValidObjectIds([...savedIds, ...localIds]);
  if (combinedIds.length === 0) {
    return [];
  }

  const activeProducts = await Product.find({
    _id: { $in: combinedIds },
    isActive: true,
  })
    .select("_id")
    .lean();

  const activeObjectIds = [];
  const activeStringIds: string[] = [];

  for (const product of activeProducts) {
    activeObjectIds.push(product._id);
    activeStringIds.push(String(product._id));
  }

  await User.findByIdAndUpdate(userId, {
    $set: { wishlist: activeObjectIds },
  });

  return activeStringIds;
}

export async function setUserWishlistIds(
  userId: string,
  ids: string[]
): Promise<string[]> {
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }

  await connectToDatabase();

  const validIds = collectUniqueValidObjectIds(ids);

  let activeProducts: Array<{ _id: mongoose.Types.ObjectId }> = [];
  if (validIds.length > 0) {
    activeProducts = await Product.find({
      _id: { $in: validIds },
      isActive: true,
    })
      .select("_id")
      .lean();
  }

  const finalObjectIds = [];
  const finalStringIds: string[] = [];

  for (const product of activeProducts) {
    finalObjectIds.push(product._id);
    finalStringIds.push(String(product._id));
  }

  await User.findByIdAndUpdate(userId, {
    $set: { wishlist: finalObjectIds },
  });

  return finalStringIds;
}
