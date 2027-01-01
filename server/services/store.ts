import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { getStorageMode } from '../config/db.ts';
import { env } from '../config/env.ts';
import { seedCategories, seedProducts, seedReviews } from '../data/seedData.ts';
import {
  CategoryModel,
  ProductModel,
  RecentlyViewedModel,
  ReviewModel,
  UserModel,
  WishlistModel,
} from '../models/index.ts';
import type {
  AvailabilityStatus,
  CategoryRecord,
  ProductQueryParams,
  ProductRecord,
  PublicUser,
  RecentlyViewedRecord,
  ReviewRecord,
  UserRecord,
  UserRole,
  WishlistRecord,
} from '../models/types.ts';

// Separate in-memory Demo Mode store (never mixed with real MongoDB records)
const demoUsers: UserRecord[] = [];
const demoCategories: CategoryRecord[] = seedCategories.map((c) => ({ ...c }));
const demoProducts: ProductRecord[] = seedProducts.map((p) => ({
  ...p,
  features: [...p.features],
  specifications: { ...p.specifications },
}));
const demoReviews: ReviewRecord[] = seedReviews.map((r) => ({ ...r }));
const demoWishlists: WishlistRecord[] = [];
const demoRecentlyViewed: RecentlyViewedRecord[] = [];

const makeId = (prefix: string) => `${prefix}-${crypto.randomBytes(6).toString('hex')}`;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function mapMongoDocId(doc: Record<string, unknown>): string {
  return String(doc._id || doc.id || '');
}

function mapProductDoc(doc: Record<string, unknown>): ProductRecord {
  const specsRaw = doc.specifications;
  const specifications: Record<string, string> = {};
  if (specsRaw instanceof Map) {
    specsRaw.forEach((v, k) => {
      specifications[String(k)] = String(v);
    });
  } else if (specsRaw && typeof specsRaw === 'object') {
    for (const [k, v] of Object.entries(specsRaw as Record<string, unknown>)) {
      specifications[k] = String(v);
    }
  }
  return {
    id: mapMongoDocId(doc),
    name: String(doc.name),
    slug: String(doc.slug),
    brand: String(doc.brand),
    category: String(doc.category),
    categoryName: String(doc.categoryName),
    image: String(doc.image),
    price: Number(doc.price),
    originalPrice: doc.originalPrice != null ? Number(doc.originalPrice) : null,
    rating: Number(doc.rating ?? 0),
    reviewCount: Number(doc.reviewCount ?? 0),
    description: String(doc.description),
    features: Array.isArray(doc.features) ? doc.features.map(String) : [],
    specifications,
    warranty: String(doc.warranty || '1 year standard warranty'),
    availability: (doc.availability as AvailabilityStatus) || 'in_stock',
    isTrending: Boolean(doc.isTrending),
    isSampleData: Boolean(doc.isSampleData),
    createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(String(doc.updatedAt)).toISOString() : new Date().toISOString(),
  };
}

export async function initializeStore(): Promise<void> {
  // Recompute initial ratings from starter reviews for Demo Mode
  for (const product of demoProducts) {
    const productRevs = demoReviews.filter((r) => r.productId === product.id);
    if (productRevs.length > 0) {
      const avg = productRevs.reduce((sum, r) => sum + r.rating, 0) / productRevs.length;
      product.rating = Number(avg.toFixed(1));
      product.reviewCount = productRevs.length;
    }
  }

  // If ADMIN_EMAIL and ADMIN_PASSWORD are provided in env, ensure that admin account exists
  if (env.adminEmail && env.adminPassword) {
    const existing = await findUserByEmail(env.adminEmail);
    if (!existing) {
      const hash = await bcrypt.hash(env.adminPassword, 10);
      await createUser({
        name: env.adminName,
        email: env.adminEmail,
        passwordHash: hash,
        role: 'admin',
      });
    }
  }

  if (getStorageMode() === 'mongodb') {
    const catCount = await CategoryModel.countDocuments();
    if (catCount === 0) {
      await CategoryModel.insertMany(
        seedCategories.map((c) => ({
          name: c.name,
          slug: c.slug,
          description: c.description,
          image: c.image,
        }))
      );
    }
    const prodCount = await ProductModel.countDocuments();
    if (prodCount === 0) {
      const inserted = await ProductModel.insertMany(
        seedProducts.map((p) => ({
          name: p.name,
          slug: p.slug,
          brand: p.brand,
          category: p.category,
          categoryName: p.categoryName,
          image: p.image,
          price: p.price,
          originalPrice: p.originalPrice,
          rating: p.rating,
          reviewCount: p.reviewCount,
          description: p.description,
          features: p.features,
          specifications: p.specifications,
          warranty: p.warranty,
          availability: p.availability,
          isTrending: p.isTrending,
          isSampleData: true,
        }))
      );
      // Map seed product ids to Mongo _ids for sample reviews
      const slugToId = new Map<string, string>();
      for (const doc of inserted) {
        slugToId.set(String(doc.slug), String(doc._id));
      }
      const idMap = new Map<string, string>();
      for (const p of seedProducts) {
        const mapped = slugToId.get(p.slug);
        if (mapped) idMap.set(p.id, mapped);
      }
      const reviewDocs = seedReviews
        .map((r) => {
          const productId = idMap.get(r.productId);
          if (!productId) return null;
          return {
            productId,
            userId: r.userId,
            userName: r.userName,
            rating: r.rating,
            title: r.title,
            comment: r.comment,
          };
        })
        .filter(Boolean);
      if (reviewDocs.length > 0) {
        await ReviewModel.insertMany(reviewDocs);
      }
    }
  }
}

/* ==================== USERS ==================== */

export async function countAdmins(): Promise<number> {
  if (getStorageMode() === 'mongodb') {
    return UserModel.countDocuments({ role: 'admin' });
  }
  return demoUsers.filter((u) => u.role === 'admin').length;
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const normalized = email.toLowerCase().trim();
  if (getStorageMode() === 'mongodb') {
    const doc = await UserModel.findOne({ email: normalized }).lean<Record<string, unknown>>();
    if (!doc) return null;
    return {
      id: mapMongoDocId(doc),
      name: String(doc.name),
      email: String(doc.email),
      passwordHash: String(doc.passwordHash),
      role: (doc.role as UserRole) || 'user',
      createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : new Date().toISOString(),
    };
  }
  return demoUsers.find((u) => u.email === normalized) || null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  if (getStorageMode() === 'mongodb') {
    try {
      const doc = await UserModel.findById(id).lean<Record<string, unknown>>();
      if (!doc) return null;
      return {
        id: mapMongoDocId(doc),
        name: String(doc.name),
        email: String(doc.email),
        passwordHash: String(doc.passwordHash),
        role: (doc.role as UserRole) || 'user',
        createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : new Date().toISOString(),
      };
    } catch {
      return null;
    }
  }
  return demoUsers.find((u) => u.id === id) || null;
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}): Promise<UserRecord> {
  const normalizedEmail = input.email.toLowerCase().trim();
  if (getStorageMode() === 'mongodb') {
    const created = await UserModel.create({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash: input.passwordHash,
      role: input.role,
    });
    return {
      id: String(created._id),
      name: created.name,
      email: created.email,
      passwordHash: created.passwordHash,
      role: created.role as UserRole,
      createdAt: created.createdAt ? created.createdAt.toISOString() : new Date().toISOString(),
    };
  }
  const user: UserRecord = {
    id: makeId('usr'),
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash: input.passwordHash,
    role: input.role,
    createdAt: new Date().toISOString(),
  };
  demoUsers.push(user);
  return user;
}

export async function listUsers(): Promise<PublicUser[]> {
  if (getStorageMode() === 'mongodb') {
    const docs = await UserModel.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean<Record<string, unknown>[]>();
    return docs.map((doc) => ({
      id: mapMongoDocId(doc),
      name: String(doc.name),
      email: String(doc.email),
      role: (doc.role as UserRole) || 'user',
      createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : new Date().toISOString(),
    }));
  }
  return demoUsers.map(toPublicUser).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/* ==================== CATEGORIES ==================== */

export async function listCategories(): Promise<CategoryRecord[]> {
  const products = await queryProducts({});
  const countMap = new Map<string, number>();
  for (const p of products) {
    countMap.set(p.category, (countMap.get(p.category) || 0) + 1);
  }

  if (getStorageMode() === 'mongodb') {
    const docs = await CategoryModel.find().sort({ name: 1 }).lean<Record<string, unknown>[]>();
    return docs.map((d) => ({
      id: mapMongoDocId(d),
      name: String(d.name),
      slug: String(d.slug),
      description: String(d.description || ''),
      image: String(d.image),
      productCount: countMap.get(String(d.slug)) || 0,
      createdAt: d.createdAt ? new Date(String(d.createdAt)).toISOString() : new Date().toISOString(),
    }));
  }
  return demoCategories.map((c) => ({
    ...c,
    productCount: countMap.get(c.slug) || 0,
  }));
}

export async function findCategoryBySlug(slug: string): Promise<CategoryRecord | null> {
  const normalized = slugify(slug);
  if (getStorageMode() === 'mongodb') {
    const doc = await CategoryModel.findOne({ slug: normalized }).lean<Record<string, unknown>>();
    if (!doc) return null;
    return {
      id: mapMongoDocId(doc),
      name: String(doc.name),
      slug: String(doc.slug),
      description: String(doc.description || ''),
      image: String(doc.image),
      createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : new Date().toISOString(),
    };
  }
  return demoCategories.find((c) => c.slug === normalized) || null;
}

export async function createCategory(input: {
  name: string;
  description: string;
  image: string;
}): Promise<CategoryRecord> {
  const slug = slugify(input.name);
  if (getStorageMode() === 'mongodb') {
    const created = await CategoryModel.create({
      name: input.name.trim(),
      slug,
      description: input.description.trim(),
      image: input.image.trim(),
    });
    return {
      id: String(created._id),
      name: created.name,
      slug: created.slug,
      description: created.description || '',
      image: created.image,
      productCount: 0,
      createdAt: created.createdAt ? created.createdAt.toISOString() : new Date().toISOString(),
    };
  }
  const cat: CategoryRecord = {
    id: makeId('cat'),
    name: input.name.trim(),
    slug,
    description: input.description.trim(),
    image: input.image.trim(),
    productCount: 0,
    createdAt: new Date().toISOString(),
  };
  demoCategories.push(cat);
  return cat;
}

export async function deleteCategoryById(id: string): Promise<boolean> {
  if (getStorageMode() === 'mongodb') {
    const res = await CategoryModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  const idx = demoCategories.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  demoCategories.splice(idx, 1);
  return true;
}

/* ==================== PRODUCTS ==================== */

export async function queryProducts(params: ProductQueryParams): Promise<ProductRecord[]> {
  let items: ProductRecord[];

  if (getStorageMode() === 'mongodb') {
    const filter: Record<string, unknown> = {};
    if (params.category) {
      filter.category = slugify(params.category);
    }
    if (params.brand) {
      filter.brand = new RegExp(`^${params.brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }
    if (params.availability) {
      filter.availability = params.availability;
    }
    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (params.minPrice !== undefined) priceFilter.$gte = params.minPrice;
      if (params.maxPrice !== undefined) priceFilter.$lte = params.maxPrice;
      filter.price = priceFilter;
    }
    if (params.minRating !== undefined) {
      filter.rating = { $gte: params.minRating };
    }
    if (params.search && params.search.trim()) {
      const escaped = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { brand: regex }, { categoryName: regex }, { description: regex }];
    }

    let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
    if (params.sort === 'price_asc') sortObj = { price: 1 };
    else if (params.sort === 'price_desc') sortObj = { price: -1 };
    else if (params.sort === 'rating_desc') sortObj = { rating: -1, reviewCount: -1 };
    else if (params.sort === 'newest') sortObj = { createdAt: -1 };

    let query = ProductModel.find(filter).sort(sortObj);
    if (params.limit && params.limit > 0) {
      query = query.limit(params.limit);
    }
    const docs = await query.lean<Record<string, unknown>[]>();
    return docs.map(mapProductDoc);
  }

  items = [...demoProducts];

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }
  if (params.category) {
    const slug = slugify(params.category);
    items = items.filter((p) => p.category === slug);
  }
  if (params.brand) {
    const b = params.brand.toLowerCase();
    items = items.filter((p) => p.brand.toLowerCase() === b);
  }
  if (params.minPrice !== undefined) {
    items = items.filter((p) => p.price >= params.minPrice!);
  }
  if (params.maxPrice !== undefined) {
    items = items.filter((p) => p.price <= params.maxPrice!);
  }
  if (params.minRating !== undefined) {
    items = items.filter((p) => p.rating >= params.minRating!);
  }
  if (params.availability) {
    items = items.filter((p) => p.availability === params.availability);
  }

  if (params.sort === 'price_asc') items.sort((a, b) => a.price - b.price);
  else if (params.sort === 'price_desc') items.sort((a, b) => b.price - a.price);
  else if (params.sort === 'rating_desc') items.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  else items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (params.limit && params.limit > 0) {
    items = items.slice(0, params.limit);
  }
  return items;
}

export async function findProductById(id: string): Promise<ProductRecord | null> {
  if (getStorageMode() === 'mongodb') {
    try {
      const doc = await ProductModel.findById(id).lean<Record<string, unknown>>();
      if (doc) return mapProductDoc(doc);
    } catch {
      // fall through to slug lookup
    }
    const bySlug = await ProductModel.findOne({ slug: id }).lean<Record<string, unknown>>();
    return bySlug ? mapProductDoc(bySlug) : null;
  }
  return demoProducts.find((p) => p.id === id || p.slug === id) || null;
}

export async function findProductsByIds(ids: string[]): Promise<ProductRecord[]> {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  const results: ProductRecord[] = [];
  for (const id of uniqueIds) {
    const product = await findProductById(id);
    if (product) results.push(product);
  }
  return results;
}

export async function listBrands(): Promise<string[]> {
  const all = await queryProducts({});
  return Array.from(new Set(all.map((p) => p.brand))).sort((a, b) => a.localeCompare(b));
}

export async function createProduct(input: {
  name: string;
  brand: string;
  category: string;
  categoryName: string;
  image: string;
  price: number;
  originalPrice: number | null;
  description: string;
  features: string[];
  specifications: Record<string, string>;
  warranty: string;
  availability: AvailabilityStatus;
  isTrending: boolean;
}): Promise<ProductRecord> {
  const baseSlug = slugify(input.name);
  const slug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
  const isSampleData = getStorageMode() === 'demo';
  if (getStorageMode() === 'mongodb') {
    const created = await ProductModel.create({
      ...input,
      slug,
      rating: 0,
      reviewCount: 0,
      isSampleData: false,
    });
    return mapProductDoc(created.toObject() as unknown as Record<string, unknown>);
  }
  const now = new Date().toISOString();
  const product: ProductRecord = {
    id: makeId('prod'),
    slug,
    name: input.name,
    brand: input.brand,
    category: input.category,
    categoryName: input.categoryName,
    image: input.image,
    price: input.price,
    originalPrice: input.originalPrice,
    rating: 0,
    reviewCount: 0,
    description: input.description,
    features: [...input.features],
    specifications: { ...input.specifications },
    warranty: input.warranty,
    availability: input.availability,
    isTrending: input.isTrending,
    isSampleData,
    createdAt: now,
    updatedAt: now,
  };
  demoProducts.unshift(product);
  return product;
}

export async function updateProduct(
  id: string,
  updates: Partial<{
    name: string;
    brand: string;
    category: string;
    categoryName: string;
    image: string;
    price: number;
    originalPrice: number | null;
    description: string;
    features: string[];
    specifications: Record<string, string>;
    warranty: string;
    availability: AvailabilityStatus;
    isTrending: boolean;
  }>
): Promise<ProductRecord | null> {
  if (getStorageMode() === 'mongodb') {
    try {
      const updated = await ProductModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean<
        Record<string, unknown>
      >();
      return updated ? mapProductDoc(updated) : null;
    } catch {
      return null;
    }
  }
  const idx = demoProducts.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  demoProducts[idx] = {
    ...demoProducts[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return demoProducts[idx];
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (getStorageMode() === 'mongodb') {
    try {
      const deleted = await ProductModel.findByIdAndDelete(id);
      if (!deleted) return false;
      await ReviewModel.deleteMany({ productId: id });
      await WishlistModel.deleteMany({ productId: id });
      await RecentlyViewedModel.deleteMany({ productId: id });
      return true;
    } catch {
      return false;
    }
  }
  const idx = demoProducts.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  demoProducts.splice(idx, 1);
  for (let i = demoReviews.length - 1; i >= 0; i--) {
    if (demoReviews[i].productId === id) demoReviews.splice(i, 1);
  }
  for (let i = demoWishlists.length - 1; i >= 0; i--) {
    if (demoWishlists[i].productId === id) demoWishlists.splice(i, 1);
  }
  for (let i = demoRecentlyViewed.length - 1; i >= 0; i--) {
    if (demoRecentlyViewed[i].productId === id) demoRecentlyViewed.splice(i, 1);
  }
  return true;
}

/* ==================== REVIEWS ==================== */

async function recalculateProductRating(productId: string): Promise<void> {
  const revs = await listReviewsByProduct(productId);
  const count = revs.length;
  const avg = count > 0 ? Number((revs.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)) : 0;
  if (getStorageMode() === 'mongodb') {
    try {
      await ProductModel.findByIdAndUpdate(productId, { $set: { rating: avg, reviewCount: count } });
    } catch {
      // ignore invalid id
    }
  } else {
    const product = demoProducts.find((p) => p.id === productId);
    if (product) {
      product.rating = avg;
      product.reviewCount = count;
    }
  }
}

export async function listReviewsByProduct(productId: string): Promise<ReviewRecord[]> {
  if (getStorageMode() === 'mongodb') {
    const docs = await ReviewModel.find({ productId }).sort({ createdAt: -1 }).lean<Record<string, unknown>[]>();
    return docs.map((d) => ({
      id: mapMongoDocId(d),
      productId: String(d.productId),
      userId: String(d.userId),
      userName: String(d.userName),
      rating: Number(d.rating),
      title: String(d.title || ''),
      comment: String(d.comment),
      createdAt: d.createdAt ? new Date(String(d.createdAt)).toISOString() : new Date().toISOString(),
      updatedAt: d.updatedAt ? new Date(String(d.updatedAt)).toISOString() : new Date().toISOString(),
    }));
  }
  return demoReviews
    .filter((r) => r.productId === productId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listAllReviews(): Promise<ReviewRecord[]> {
  if (getStorageMode() === 'mongodb') {
    const docs = await ReviewModel.find().sort({ createdAt: -1 }).lean<Record<string, unknown>[]>();
    return docs.map((d) => ({
      id: mapMongoDocId(d),
      productId: String(d.productId),
      userId: String(d.userId),
      userName: String(d.userName),
      rating: Number(d.rating),
      title: String(d.title || ''),
      comment: String(d.comment),
      createdAt: d.createdAt ? new Date(String(d.createdAt)).toISOString() : new Date().toISOString(),
      updatedAt: d.updatedAt ? new Date(String(d.updatedAt)).toISOString() : new Date().toISOString(),
    }));
  }
  return [...demoReviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listReviewsByUser(userId: string): Promise<ReviewRecord[]> {
  if (getStorageMode() === 'mongodb') {
    const docs = await ReviewModel.find({ userId }).sort({ createdAt: -1 }).lean<Record<string, unknown>[]>();
    return docs.map((d) => ({
      id: mapMongoDocId(d),
      productId: String(d.productId),
      userId: String(d.userId),
      userName: String(d.userName),
      rating: Number(d.rating),
      title: String(d.title || ''),
      comment: String(d.comment),
      createdAt: d.createdAt ? new Date(String(d.createdAt)).toISOString() : new Date().toISOString(),
      updatedAt: d.updatedAt ? new Date(String(d.updatedAt)).toISOString() : new Date().toISOString(),
    }));
  }
  return demoReviews
    .filter((r) => r.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findReviewById(id: string): Promise<ReviewRecord | null> {
  if (getStorageMode() === 'mongodb') {
    try {
      const d = await ReviewModel.findById(id).lean<Record<string, unknown>>();
      if (!d) return null;
      return {
        id: mapMongoDocId(d),
        productId: String(d.productId),
        userId: String(d.userId),
        userName: String(d.userName),
        rating: Number(d.rating),
        title: String(d.title || ''),
        comment: String(d.comment),
        createdAt: d.createdAt ? new Date(String(d.createdAt)).toISOString() : new Date().toISOString(),
        updatedAt: d.updatedAt ? new Date(String(d.updatedAt)).toISOString() : new Date().toISOString(),
      };
    } catch {
      return null;
    }
  }
  return demoReviews.find((r) => r.id === id) || null;
}

export async function findUserReviewForProduct(userId: string, productId: string): Promise<ReviewRecord | null> {
  if (getStorageMode() === 'mongodb') {
    const d = await ReviewModel.findOne({ userId, productId }).lean<Record<string, unknown>>();
    if (!d) return null;
    return {
      id: mapMongoDocId(d),
      productId: String(d.productId),
      userId: String(d.userId),
      userName: String(d.userName),
      rating: Number(d.rating),
      title: String(d.title || ''),
      comment: String(d.comment),
      createdAt: d.createdAt ? new Date(String(d.createdAt)).toISOString() : new Date().toISOString(),
      updatedAt: d.updatedAt ? new Date(String(d.updatedAt)).toISOString() : new Date().toISOString(),
    };
  }
  return demoReviews.find((r) => r.userId === userId && r.productId === productId) || null;
}

export async function createReview(input: {
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
}): Promise<ReviewRecord> {
  let review: ReviewRecord;
  if (getStorageMode() === 'mongodb') {
    const created = await ReviewModel.create(input);
    review = {
      id: String(created._id),
      productId: created.productId,
      userId: created.userId,
      userName: created.userName,
      rating: created.rating,
      title: created.title || '',
      comment: created.comment,
      createdAt: created.createdAt ? created.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: created.updatedAt ? created.updatedAt.toISOString() : new Date().toISOString(),
    };
  } else {
    const now = new Date().toISOString();
    review = {
      id: makeId('rev'),
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    demoReviews.unshift(review);
  }
  await recalculateProductRating(input.productId);
  return review;
}

export async function updateReview(
  id: string,
  updates: { rating: number; title: string; comment: string }
): Promise<ReviewRecord | null> {
  let updated: ReviewRecord | null = null;
  if (getStorageMode() === 'mongodb') {
    const doc = await ReviewModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean<
      Record<string, unknown>
    >();
    if (!doc) return null;
    updated = {
      id: mapMongoDocId(doc),
      productId: String(doc.productId),
      userId: String(doc.userId),
      userName: String(doc.userName),
      rating: Number(doc.rating),
      title: String(doc.title || ''),
      comment: String(doc.comment),
      createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : new Date().toISOString(),
      updatedAt: doc.updatedAt ? new Date(String(doc.updatedAt)).toISOString() : new Date().toISOString(),
    };
  } else {
    const idx = demoReviews.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    demoReviews[idx] = {
      ...demoReviews[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    updated = demoReviews[idx];
  }
  await recalculateProductRating(updated.productId);
  return updated;
}

export async function deleteReview(id: string): Promise<boolean> {
  const existing = await findReviewById(id);
  if (!existing) return false;
  if (getStorageMode() === 'mongodb') {
    await ReviewModel.findByIdAndDelete(id);
  } else {
    const idx = demoReviews.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    demoReviews.splice(idx, 1);
  }
  await recalculateProductRating(existing.productId);
  return true;
}

/* ==================== WISHLIST ==================== */

export async function getUserWishlistProductIds(userId: string): Promise<string[]> {
  if (getStorageMode() === 'mongodb') {
    const docs = await WishlistModel.find({ userId }).sort({ createdAt: -1 }).lean<Record<string, unknown>[]>();
    return docs.map((d) => String(d.productId));
  }
  return demoWishlists
    .filter((w) => w.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((w) => w.productId);
}

export async function addToWishlist(userId: string, productId: string): Promise<{ added: boolean }> {
  if (getStorageMode() === 'mongodb') {
    const exists = await WishlistModel.findOne({ userId, productId });
    if (exists) return { added: false };
    await WishlistModel.create({ userId, productId });
    return { added: true };
  }
  if (demoWishlists.some((w) => w.userId === userId && w.productId === productId)) {
    return { added: false };
  }
  demoWishlists.push({
    id: makeId('wish'),
    userId,
    productId,
    createdAt: new Date().toISOString(),
  });
  return { added: true };
}

export async function removeFromWishlist(userId: string, productId: string): Promise<boolean> {
  if (getStorageMode() === 'mongodb') {
    const res = await WishlistModel.findOneAndDelete({ userId, productId });
    return Boolean(res);
  }
  const idx = demoWishlists.findIndex((w) => w.userId === userId && w.productId === productId);
  if (idx === -1) return false;
  demoWishlists.splice(idx, 1);
  return true;
}

/* ==================== RECENTLY VIEWED ==================== */

export async function recordRecentlyViewed(userId: string, productId: string): Promise<void> {
  if (getStorageMode() === 'mongodb') {
    await RecentlyViewedModel.findOneAndUpdate(
      { userId, productId },
      { $set: { viewedAt: new Date() } },
      { upsert: true, new: true }
    );
    return;
  }
  const existing = demoRecentlyViewed.find((r) => r.userId === userId && r.productId === productId);
  if (existing) {
    existing.viewedAt = new Date().toISOString();
  } else {
    demoRecentlyViewed.unshift({
      id: makeId('rv'),
      userId,
      productId,
      viewedAt: new Date().toISOString(),
    });
  }
}

export async function getRecentlyViewedProducts(userId: string, limit = 8): Promise<(ProductRecord & { viewedAt: string })[]> {
  let entries: { productId: string; viewedAt: string }[];
  if (getStorageMode() === 'mongodb') {
    const docs = await RecentlyViewedModel.find({ userId })
      .sort({ viewedAt: -1 })
      .limit(limit)
      .lean<Record<string, unknown>[]>();
    entries = docs.map((d) => ({
      productId: String(d.productId),
      viewedAt: d.viewedAt ? new Date(String(d.viewedAt)).toISOString() : new Date().toISOString(),
    }));
  } else {
    entries = demoRecentlyViewed
      .filter((r) => r.userId === userId)
      .sort((a, b) => b.viewedAt.localeCompare(a.viewedAt))
      .slice(0, limit)
      .map((r) => ({ productId: r.productId, viewedAt: r.viewedAt }));
  }

  const results: (ProductRecord & { viewedAt: string })[] = [];
  for (const entry of entries) {
    const product = await findProductById(entry.productId);
    if (product) {
      results.push({ ...product, viewedAt: entry.viewedAt });
    }
  }
  return results;
}
