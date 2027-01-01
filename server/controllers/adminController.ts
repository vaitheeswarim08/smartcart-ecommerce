import type { Response } from 'express';
import { getStorageMode } from '../config/db.ts';
import { IMG } from '../data/seedData.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import {
  asCleanString,
  hasNoSqlOperator,
  isSafeImageUrl,
  sanitizeSpecs,
} from '../middleware/validate.ts';
import type { AvailabilityStatus } from '../models/types.ts';
import {
  createCategory,
  createProduct,
  deleteCategoryById,
  deleteProduct,
  findCategoryBySlug,
  findProductById,
  listAllReviews,
  listCategories,
  listUsers,
  queryProducts,
  slugify,
  updateProduct,
} from '../services/store.ts';

const VALID_AVAILABILITY = new Set<AvailabilityStatus>(['in_stock', 'limited', 'out_of_stock']);

function defaultImageForCategory(slug: string): string {
  if (slug.includes('phone')) return IMG.smartphones;
  if (slug.includes('laptop')) return IMG.laptops;
  if (slug.includes('electronic')) return IMG.electronics;
  if (slug.includes('appliance')) return IMG.appliances;
  return IMG.accessories;
}

export async function getAdminOverview(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const [products, categories, users, reviews] = await Promise.all([
    queryProducts({}),
    listCategories(),
    listUsers(),
    listAllReviews(),
  ]);

  res.json({
    storageMode: getStorageMode(),
    stats: {
      products: products.length,
      categories: categories.length,
      users: users.length,
      reviews: reviews.length,
      outOfStock: products.filter((p) => p.availability === 'out_of_stock').length,
      limited: products.filter((p) => p.availability === 'limited').length,
    },
  });
}

export async function adminCreateProduct(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (hasNoSqlOperator(req.body)) {
    res.status(400).json({ error: 'Invalid input format.' });
    return;
  }

  const name = asCleanString(req.body?.name, 140);
  const brand = asCleanString(req.body?.brand, 60);
  const categorySlug = slugify(asCleanString(req.body?.category, 60));
  const price = Number(req.body?.price);
  const originalPriceRaw = req.body?.originalPrice;
  const originalPrice =
    originalPriceRaw === '' || originalPriceRaw === null || originalPriceRaw === undefined
      ? null
      : Number(originalPriceRaw);
  const description = asCleanString(req.body?.description, 1500);
  const warranty = asCleanString(req.body?.warranty, 160) || '1 year standard warranty';
  const rawAvail = asCleanString(req.body?.availability, 30) as AvailabilityStatus;
  const availability: AvailabilityStatus = VALID_AVAILABILITY.has(rawAvail) ? rawAvail : 'in_stock';
  const isTrending = Boolean(req.body?.isTrending);
  const rawImage = asCleanString(req.body?.image, 400);
  const image = isSafeImageUrl(rawImage) ? rawImage : defaultImageForCategory(categorySlug);

  if (name.length < 2 || brand.length < 2) {
    res.status(400).json({ error: 'Product name and brand are required.' });
    return;
  }
  if (!Number.isFinite(price) || price <= 0) {
    res.status(400).json({ error: 'Price must be a positive number.' });
    return;
  }
  if (originalPrice !== null && (!Number.isFinite(originalPrice) || originalPrice <= 0)) {
    res.status(400).json({ error: 'Original price must be a positive number or blank.' });
    return;
  }
  if (description.length < 10) {
    res.status(400).json({ error: 'Please provide a concise product description (10+ characters).' });
    return;
  }

  const category = await findCategoryBySlug(categorySlug);
  if (!category) {
    res.status(400).json({ error: 'Selected category does not exist.' });
    return;
  }

  const features = Array.isArray(req.body?.features)
    ? req.body.features.map((f: unknown) => asCleanString(f, 160)).filter(Boolean).slice(0, 12)
    : [];
  const specifications = sanitizeSpecs(req.body?.specifications);

  const created = await createProduct({
    name,
    brand,
    category: category.slug,
    categoryName: category.name,
    image,
    price,
    originalPrice,
    description,
    features,
    specifications,
    warranty,
    availability,
    isTrending,
  });

  res.status(201).json({
    message: 'Product added to catalog.',
    product: created,
    storageMode: getStorageMode(),
  });
}

export async function adminUpdateProduct(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (hasNoSqlOperator(req.body)) {
    res.status(400).json({ error: 'Invalid input format.' });
    return;
  }

  const id = asCleanString(req.params.id, 120);
  const existing = await findProductById(id);
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const updates: Parameters<typeof updateProduct>[1] = {};

  if (req.body?.name !== undefined) {
    const name = asCleanString(req.body.name, 140);
    if (name.length < 2) {
      res.status(400).json({ error: 'Product name must be at least 2 characters.' });
      return;
    }
    updates.name = name;
  }
  if (req.body?.brand !== undefined) {
    const brand = asCleanString(req.body.brand, 60);
    if (brand.length < 2) {
      res.status(400).json({ error: 'Brand must be at least 2 characters.' });
      return;
    }
    updates.brand = brand;
  }
  if (req.body?.category !== undefined) {
    const cat = await findCategoryBySlug(asCleanString(req.body.category, 60));
    if (!cat) {
      res.status(400).json({ error: 'Category does not exist.' });
      return;
    }
    updates.category = cat.slug;
    updates.categoryName = cat.name;
  }
  if (req.body?.price !== undefined) {
    const price = Number(req.body.price);
    if (!Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Price must be a positive number.' });
      return;
    }
    updates.price = price;
  }
  if (req.body?.originalPrice !== undefined) {
    if (req.body.originalPrice === '' || req.body.originalPrice === null) {
      updates.originalPrice = null;
    } else {
      const op = Number(req.body.originalPrice);
      if (!Number.isFinite(op) || op <= 0) {
        res.status(400).json({ error: 'Original price must be positive or empty.' });
        return;
      }
      updates.originalPrice = op;
    }
  }
  if (req.body?.description !== undefined) {
    updates.description = asCleanString(req.body.description, 1500);
  }
  if (req.body?.warranty !== undefined) {
    updates.warranty = asCleanString(req.body.warranty, 160);
  }
  if (req.body?.availability !== undefined) {
    const rawAvail = asCleanString(req.body.availability, 30) as AvailabilityStatus;
    if (!VALID_AVAILABILITY.has(rawAvail)) {
      res.status(400).json({ error: 'Invalid availability status.' });
      return;
    }
    updates.availability = rawAvail;
  }
  if (req.body?.isTrending !== undefined) {
    updates.isTrending = Boolean(req.body.isTrending);
  }
  if (req.body?.image !== undefined) {
    const img = asCleanString(req.body.image, 400);
    if (img && isSafeImageUrl(img)) {
      updates.image = img;
    }
  }
  if (req.body?.features !== undefined && Array.isArray(req.body.features)) {
    updates.features = req.body.features
      .map((f: unknown) => asCleanString(f, 160))
      .filter(Boolean)
      .slice(0, 12);
  }
  if (req.body?.specifications !== undefined) {
    updates.specifications = sanitizeSpecs(req.body.specifications);
  }

  const updated = await updateProduct(id, updates);
  res.json({
    message: 'Product updated.',
    product: updated,
    storageMode: getStorageMode(),
  });
}

export async function adminDeleteProduct(req: AuthenticatedRequest, res: Response): Promise<void> {
  const id = asCleanString(req.params.id, 120);
  const removed = await deleteProduct(id);
  if (!removed) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ message: 'Product deleted.' });
}

export async function adminCreateCategory(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (hasNoSqlOperator(req.body)) {
    res.status(400).json({ error: 'Invalid input format.' });
    return;
  }
  const name = asCleanString(req.body?.name, 60);
  const description = asCleanString(req.body?.description, 240);
  const rawImage = asCleanString(req.body?.image, 400);
  const slug = slugify(name);

  if (name.length < 2) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }
  const existing = await findCategoryBySlug(slug);
  if (existing) {
    res.status(409).json({ error: 'A category with this name already exists.' });
    return;
  }

  const category = await createCategory({
    name,
    description: description || `Explore products in ${name}.`,
    image: isSafeImageUrl(rawImage) ? rawImage : defaultImageForCategory(slug),
  });

  res.status(201).json({
    message: 'Category created.',
    category,
  });
}

export async function adminDeleteCategory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const id = asCleanString(req.params.id, 120);
  const removed = await deleteCategoryById(id);
  if (!removed) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }
  res.json({ message: 'Category removed.' });
}

export async function adminListUsers(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const users = await listUsers();
  res.json({ users });
}

export async function adminListReviews(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const reviews = await listAllReviews();
  const enriched = await Promise.all(
    reviews.map(async (rev) => {
      const product = await findProductById(rev.productId);
      return {
        ...rev,
        productName: product?.name || 'Deleted product',
      };
    })
  );
  res.json({ reviews: enriched });
}
