import express from 'express';
import { db } from '../data/store.js';
import { CATEGORIES, COUPONS } from '../data/seedProducts.js';
import { requireAuth, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/meta', async (_req, res) => {
  const products = await db.listProducts();
  const brands = [...new Set(products.map((p) => p.brand))].sort();
  res.json({ categories: CATEGORIES, brands, coupons: COUPONS });
});

router.get('/suggestions', async (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  if (!q) return res.json({ suggestions: [] });
  const all = await db.listProducts();
  const matched = all
    .filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
    .slice(0, 6)
    .map((p) => ({
      _id: p._id,
      slug: p.slug,
      title: p.title,
      brand: p.brand,
      category: p.category,
      price: p.price,
      image: p.image,
    }));
  res.json({ suggestions: matched });
});

router.get('/', async (req, res) => {
  const {
    q = '',
    category = '',
    brand = '',
    minPrice,
    maxPrice,
    minRating,
    assured,
    flashDeal,
    featured,
    sort = 'popular',
    page = '1',
    limit = '24',
  } = req.query;

  let items = await db.listProducts();

  if (q.trim()) {
    const term = q.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.title.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        (p.description || '').toLowerCase().includes(term)
    );
  }
  if (category && category !== 'All') {
    const cats = category.split(',').map((c) => c.trim().toLowerCase());
    items = items.filter((p) => cats.includes(p.category.toLowerCase()));
  }
  if (brand) {
    const brands = brand.split(',').map((b) => b.trim().toLowerCase());
    items = items.filter((p) => brands.includes(p.brand.toLowerCase()));
  }
  if (minPrice !== undefined && minPrice !== '') {
    items = items.filter((p) => p.price >= Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    items = items.filter((p) => p.price <= Number(maxPrice));
  }
  if (minRating !== undefined && minRating !== '') {
    items = items.filter((p) => p.rating >= Number(minRating));
  }
  if (assured === 'true') items = items.filter((p) => p.assured);
  if (flashDeal === 'true') items = items.filter((p) => p.flashDeal);
  if (featured === 'true') items = items.filter((p) => p.featured);

  switch (sort) {
    case 'price_asc':
      items.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      items.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      items.sort((a, b) => b.rating - a.rating);
      break;
    case 'discount':
      items.sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp);
      break;
    default:
      items.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const perPage = Math.max(1, Math.min(50, parseInt(limit, 10) || 24));
  const total = items.length;
  const paginated = items.slice((pageNum - 1) * perPage, pageNum * perPage);

  res.json({
    products: paginated,
    total,
    page: pageNum,
    pages: Math.ceil(total / perPage),
  });
});

router.get('/:id', async (req, res) => {
  const product = await db.getProductById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  const all = await db.listProducts();
  const related = all
    .filter((p) => p.category === product.category && p._id !== product._id)
    .slice(0, 5);
  res.json({ product, related });
});

router.post('/:id/reviews', requireAuth, async (req, res) => {
  const { rating, title, comment } = req.body;
  if (!rating || !title || !comment) {
    return res.status(400).json({ message: 'Rating, title, and comment are required.' });
  }
  const updated = await db.addReview(req.params.id, {
    userId: req.user._id,
    userName: req.user.name,
    rating: Math.max(1, Math.min(5, Number(rating))),
    title: title.trim(),
    comment: comment.trim(),
    verified: true,
  });
  if (!updated) return res.status(404).json({ message: 'Product not found.' });
  res.status(201).json({ product: updated });
});

// Admin CRUD
router.post('/', requireAuth, adminOnly, async (req, res) => {
  try {
    const { title, brand, category, price, mrp, image, description } = req.body;
    if (!title || !brand || !category || !price || !image) {
      return res.status(400).json({ message: 'Title, brand, category, price, and image URL are required.' });
    }
    const created = await db.createProduct({
      ...req.body,
      mrp: mrp || Math.round(Number(price) * 1.25),
      description: description || `${brand} ${title} — curated and verified on Lynxes.`,
    });
    res.status(201).json({ product: created });
  } catch (err) {
    res.status(400).json({ message: 'Failed to create product.', error: err.message });
  }
});

router.put('/:id', requireAuth, adminOnly, async (req, res) => {
  const updated = await db.updateProduct(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Product not found.' });
  res.json({ product: updated });
});

router.delete('/:id', requireAuth, adminOnly, async (req, res) => {
  const ok = await db.deleteProduct(req.params.id);
  if (!ok) return res.status(404).json({ message: 'Product not found.' });
  res.json({ deleted: true });
});

export default router;
