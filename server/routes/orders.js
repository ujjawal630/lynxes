import express from 'express';
import { db } from '../data/store.js';
import { COUPONS } from '../data/seedProducts.js';
import { requireAuth, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const userId = req.user.role === 'admin' && req.query.all === 'true' ? null : req.user._id;
  const orders = await db.listOrders(userId);
  res.json({ orders });
});

router.post('/validate-coupon', (req, res) => {
  const code = (req.body.code || '').trim().toUpperCase();
  const subtotal = Number(req.body.subtotal || 0);
  const coupon = COUPONS[code];
  if (!coupon) {
    return res.status(404).json({ message: 'Invalid coupon code. Try LYNXES10 or QUITEGOOD.' });
  }
  if (subtotal < coupon.minOrder) {
    return res.status(400).json({ message: `Minimum order value for ${code} is ₹${coupon.minOrder.toLocaleString('en-IN')}.` });
  }
  const discount = coupon.discountPercent
    ? Math.min(coupon.maxDiscount, Math.round((subtotal * coupon.discountPercent) / 100))
    : coupon.flatDiscount;
  res.json({ code, discount, label: coupon.label });
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { items, address, paymentMethod = 'UPI', couponCode = '' } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }
    if (!address || !address.fullName || !address.pincode || !address.street) {
      return res.status(400).json({ message: 'Please select a valid delivery address.' });
    }

    const products = await db.listProducts();
    const byId = new Map(products.map((p) => [p._id, p]));

    const orderItems = [];
    let mrpTotal = 0;
    let sellingTotal = 0;

    for (const raw of items) {
      const prod = byId.get(String(raw.productId));
      if (!prod) continue;
      const qty = Math.max(1, Math.min(10, Number(raw.qty) || 1));
      mrpTotal += prod.mrp * qty;
      sellingTotal += prod.price * qty;
      orderItems.push({
        productId: prod._id,
        title: prod.title,
        brand: prod.brand,
        image: prod.image,
        price: prod.price,
        mrp: prod.mrp,
        qty,
        variant: raw.variant || { color: '', size: '' },
      });
    }

    if (orderItems.length === 0) {
      return res.status(400).json({ message: 'No valid products found in order.' });
    }

    let couponDiscount = 0;
    const cleanCode = couponCode.trim().toUpperCase();
    if (cleanCode && COUPONS[cleanCode]) {
      const c = COUPONS[cleanCode];
      if (sellingTotal >= c.minOrder) {
        couponDiscount = c.discountPercent
          ? Math.min(c.maxDiscount, Math.round((sellingTotal * c.discountPercent) / 100))
          : c.flatDiscount;
      }
    }

    const deliveryFee = sellingTotal >= 499 ? 0 : 49;
    const finalAmount = Math.max(0, sellingTotal - couponDiscount + deliveryFee);
    const coinsEarned = Math.floor(finalAmount / 100);

    const order = await db.createOrder({
      userId: req.user._id,
      items: orderItems,
      address,
      paymentMethod,
      pricing: {
        mrpTotal,
        discount: mrpTotal - sellingTotal,
        couponCode: couponDiscount ? cleanCode : '',
        couponDiscount,
        deliveryFee,
        finalAmount,
        coinsEarned,
      },
      status: 'Confirmed',
    });

    await db.saveCart(req.user._id, []);
    await db.addCoins(req.user._id, coinsEarned);

    res.status(201).json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Failed to place order.', error: err.message });
  }
});

router.patch('/:id/status', requireAuth, adminOnly, async (req, res) => {
  const allowed = ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
  const { status } = req.body;
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: 'Invalid status value.' });
  }
  const updated = await db.updateOrderStatus(req.params.id, status);
  if (!updated) return res.status(404).json({ message: 'Order not found.' });
  res.json({ order: updated });
});

export default router;
