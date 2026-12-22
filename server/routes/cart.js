import express from 'express';
import { db } from '../data/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

async function hydrateCart(rawItems) {
  const products = await db.listProducts();
  const byId = new Map(products.map((p) => [p._id, p]));
  return rawItems
    .map((item) => {
      const product = byId.get(String(item.productId));
      if (!product) return null;
      return {
        productId: product._id,
        qty: item.qty,
        variant: item.variant || { color: '', size: '' },
        product,
      };
    })
    .filter(Boolean);
}

router.get('/', requireAuth, async (req, res) => {
  const raw = await db.getCart(req.user._id);
  const items = await hydrateCart(raw);
  res.json({ items });
});

router.post('/sync', requireAuth, async (req, res) => {
  const incoming = Array.isArray(req.body.items) ? req.body.items : [];
  const normalized = incoming
    .filter((i) => i.productId && i.qty > 0)
    .map((i) => ({
      productId: String(i.productId),
      qty: Math.min(10, Math.max(1, Number(i.qty) || 1)),
      variant: i.variant || { color: '', size: '' },
    }));
  await db.saveCart(req.user._id, normalized);
  const items = await hydrateCart(normalized);
  res.json({ items });
});

export default router;
