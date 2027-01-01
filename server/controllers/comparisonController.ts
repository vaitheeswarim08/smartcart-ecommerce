import type { Request, Response } from 'express';
import { asCleanString } from '../middleware/validate.ts';
import { findProductsByIds } from '../services/store.ts';

export async function compareProducts(req: Request, res: Response): Promise<void> {
  const rawIds = asCleanString(req.query.ids, 600);
  const ids = rawIds
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  if (ids.length < 2) {
    res.status(400).json({ error: 'Select at least 2 products to compare side by side.' });
    return;
  }

  const products = await findProductsByIds(ids);
  if (products.length < 2) {
    res.status(404).json({ error: 'At least 2 valid products are required for comparison.' });
    return;
  }

  const minPrice = Math.min(...products.map((p) => p.price));
  const maxRating = Math.max(...products.map((p) => p.rating));
  const lowestPriceProductIds = products.filter((p) => p.price === minPrice).map((p) => p.id);
  const highestRatedProductIds =
    maxRating > 0 ? products.filter((p) => p.rating === maxRating).map((p) => p.id) : [];

  const allSpecKeys = Array.from(
    new Set(products.flatMap((p) => Object.keys(p.specifications || {})))
  );

  const specificationRows = allSpecKeys.map((key) => {
    const values = products.map((p) => p.specifications?.[key] || 'Not listed');
    const uniqueValues = new Set(values.map((v) => v.toLowerCase()));
    return {
      label: key,
      values,
      hasDifference: uniqueValues.size > 1,
    };
  });

  const categoriesCompared = Array.from(new Set(products.map((p) => p.categoryName)));
  const incompleteSpecsCount = specificationRows.filter((row) =>
    row.values.some((v) => v === 'Not listed')
  ).length;

  res.json({
    products,
    specificationRows,
    summary: {
      lowestPrice: minPrice,
      lowestPriceProductIds,
      highestRating: maxRating,
      highestRatedProductIds,
      categoriesCompared,
      incompleteSpecsCount,
      explanation:
        'Highlights reflect only the listed catalog price (lowest numeric value) and reviewer rating average (highest numeric score). Because individual priorities differ and some specs may not be comparable across categories, SmartCart does not declare an absolute overall winner.',
    },
  });
}
