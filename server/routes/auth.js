import express from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../data/store.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ message: 'Name, valid email, and password (6+ chars) are required.' });
    }
    const existing = await db.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.createUser({ name: name.trim(), email, passwordHash });
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed.', error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await db.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const safe = db.sanitizeUser(user);
    const token = signToken(safe);
    res.json({ token, user: safe });
  } catch (err) {
    res.status(500).json({ message: 'Login failed.', error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: req.user });
});

router.post('/addresses', requireAuth, async (req, res) => {
  const { fullName, phone, pincode, street, city, state, label } = req.body;
  if (!fullName || !phone || !pincode || !street || !city || !state) {
    return res.status(400).json({ message: 'Please fill all address fields.' });
  }
  const updated = await db.addAddress(req.user._id, { fullName, phone, pincode, street, city, state, label: label || 'Home' });
  res.status(201).json({ user: updated });
});

router.post('/wishlist/:productId', requireAuth, async (req, res) => {
  const wishlist = await db.toggleWishlist(req.user._id, req.params.productId);
  res.json({ wishlist });
});

export default router;
