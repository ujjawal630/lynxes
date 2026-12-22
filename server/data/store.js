import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'node:url';
import { isMongoConnected } from '../config/db.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';
import { seedProducts } from './seedProducts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, 'db.json');

let memoryDB = null;

function createId() {
  return crypto.randomBytes(12).toString('hex');
}

function loadLocalDB() {
  if (memoryDB) return memoryDB;
  if (fs.existsSync(DB_FILE)) {
    try {
      memoryDB = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      return memoryDB;
    } catch {
      // recreate if corrupted
    }
  }
  const now = new Date().toISOString();
  memoryDB = {
    users: [
      {
        _id: 'demo-user-001',
        name: 'Aarav Demo',
        email: 'demo@lynxes.in',
        passwordHash: bcrypt.hashSync('lynxes123', 10),
        role: 'user',
        lynxCoins: 450,
        wishlist: ['prod-1', 'prod-12'],
        addresses: [
          {
            _id: 'addr-1',
            fullName: 'Aarav Demo',
            phone: '9876543210',
            pincode: '110001',
            street: '42 Connaught Place, Inner Circle',
            city: 'New Delhi',
            state: 'Delhi',
            label: 'Home',
          },
        ],
        createdAt: now,
      },
      {
        _id: 'admin-user-001',
        name: 'Lynxes Admin',
        email: 'admin@lynxes.in',
        passwordHash: bcrypt.hashSync('admin123', 10),
        role: 'admin',
        lynxCoins: 1200,
        wishlist: [],
        addresses: [],
        createdAt: now,
      },
    ],
    products: seedProducts.map((p, idx) => ({
      _id: `prod-${idx + 1}`,
      ...p,
      createdAt: now,
      updatedAt: now,
    })),
    carts: [],
    orders: [
      {
        _id: 'ord-seed-1',
        orderNumber: 'LYX-2026-8412',
        userId: 'demo-user-001',
        items: [
          {
            productId: 'prod-9',
            title: seedProducts[8].title,
            brand: seedProducts[8].brand,
            image: seedProducts[8].image,
            price: seedProducts[8].price,
            mrp: seedProducts[8].mrp,
            qty: 1,
            variant: { color: 'White', size: 'Standard' },
          },
        ],
        address: {
          fullName: 'Aarav Demo',
          phone: '9876543210',
          pincode: '110001',
          street: '42 Connaught Place, Inner Circle',
          city: 'New Delhi',
          state: 'Delhi',
          label: 'Home',
        },
        paymentMethod: 'UPI',
        pricing: {
          mrpTotal: 14900,
          discount: 3401,
          couponCode: 'LYNXES10',
          couponDiscount: 1150,
          deliveryFee: 0,
          finalAmount: 10349,
          coinsEarned: 103,
        },
        status: 'Shipped',
        createdAt: '2026-12-20T09:15:00.000Z',
        updatedAt: '2026-12-21T16:40:00.000Z',
      },
    ],
  };
  saveLocalDB();
  return memoryDB;
}

function saveLocalDB() {
  if (!memoryDB) return;
  fs.writeFileSync(DB_FILE, JSON.stringify(memoryDB, null, 2), 'utf-8');
}

export async function initSeedData() {
  if (isMongoConnected()) {
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(seedProducts);
      console.log(`🌱 Seeded ${seedProducts.length} products into MongoDB.`);
    }
    const adminExists = await User.findOne({ email: 'admin@lynxes.in' });
    if (!adminExists) {
      await User.create({
        name: 'Lynxes Admin',
        email: 'admin@lynxes.in',
        passwordHash: await bcrypt.hash('admin123', 10),
        role: 'admin',
        lynxCoins: 1200,
      });
    }
    const demoExists = await User.findOne({ email: 'demo@lynxes.in' });
    if (!demoExists) {
      await User.create({
        name: 'Aarav Demo',
        email: 'demo@lynxes.in',
        passwordHash: await bcrypt.hash('lynxes123', 10),
        role: 'user',
        lynxCoins: 450,
        addresses: [
          {
            fullName: 'Aarav Demo',
            phone: '9876543210',
            pincode: '110001',
            street: '42 Connaught Place, Inner Circle',
            city: 'New Delhi',
            state: 'Delhi',
            label: 'Home',
          },
        ],
      });
    }
  } else {
    loadLocalDB();
    console.log(`📦 Local JSON Store ready with ${memoryDB.products.length} products.`);
  }
}

function sanitizeUser(u) {
  if (!u) return null;
  const obj = typeof u.toObject === 'function' ? u.toObject() : { ...u };
  delete obj.passwordHash;
  obj._id = String(obj._id);
  return obj;
}

function normalizeProduct(p) {
  if (!p) return null;
  const obj = typeof p.toObject === 'function' ? p.toObject() : { ...p };
  obj._id = String(obj._id);
  if (obj.specs instanceof Map) {
    obj.specs = Object.fromEntries(obj.specs.entries());
  }
  return obj;
}

export const db = {
  // ---- USERS ----
  async findUserByEmail(email) {
    const clean = email.toLowerCase().trim();
    if (isMongoConnected()) {
      return User.findOne({ email: clean });
    }
    const store = loadLocalDB();
    return store.users.find((u) => u.email === clean) || null;
  },
  async findUserById(id) {
    if (isMongoConnected()) {
      return User.findById(id).catch(() => null);
    }
    const store = loadLocalDB();
    return store.users.find((u) => u._id === String(id)) || null;
  },
  async createUser({ name, email, passwordHash, role = 'user' }) {
    if (isMongoConnected()) {
      const user = await User.create({ name, email: email.toLowerCase(), passwordHash, role, lynxCoins: 250 });
      return sanitizeUser(user);
    }
    const store = loadLocalDB();
    const user = {
      _id: createId(),
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      lynxCoins: 250,
      wishlist: [],
      addresses: [],
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
    saveLocalDB();
    return sanitizeUser(user);
  },
  async addAddress(userId, address) {
    if (isMongoConnected()) {
      const user = await User.findById(userId);
      if (!user) return null;
      user.addresses.push(address);
      await user.save();
      return sanitizeUser(user);
    }
    const store = loadLocalDB();
    const user = store.users.find((u) => u._id === String(userId));
    if (!user) return null;
    user.addresses = user.addresses || [];
    user.addresses.push({ _id: createId(), ...address });
    saveLocalDB();
    return sanitizeUser(user);
  },
  async toggleWishlist(userId, productId) {
    if (isMongoConnected()) {
      const user = await User.findById(userId);
      if (!user) return null;
      const idx = user.wishlist.indexOf(productId);
      if (idx === -1) user.wishlist.push(productId);
      else user.wishlist.splice(idx, 1);
      await user.save();
      return user.wishlist;
    }
    const store = loadLocalDB();
    const user = store.users.find((u) => u._id === String(userId));
    if (!user) return null;
    user.wishlist = user.wishlist || [];
    const idx = user.wishlist.indexOf(String(productId));
    if (idx === -1) user.wishlist.push(String(productId));
    else user.wishlist.splice(idx, 1);
    saveLocalDB();
    return user.wishlist;
  },
  async addCoins(userId, coins) {
    if (coins <= 0) return;
    if (isMongoConnected()) {
      await User.findByIdAndUpdate(userId, { $inc: { lynxCoins: coins } });
      return;
    }
    const store = loadLocalDB();
    const user = store.users.find((u) => u._id === String(userId));
    if (user) {
      user.lynxCoins = (user.lynxCoins || 0) + coins;
      saveLocalDB();
    }
  },
  sanitizeUser,

  // ---- PRODUCTS ----
  async listProducts() {
    if (isMongoConnected()) {
      const docs = await Product.find().sort({ createdAt: -1 });
      return docs.map(normalizeProduct);
    }
    return loadLocalDB().products.map(normalizeProduct);
  },
  async getProductById(id) {
    if (isMongoConnected()) {
      const doc = await Product.findById(id).catch(() => null);
      if (doc) return normalizeProduct(doc);
      const bySlug = await Product.findOne({ slug: id });
      return normalizeProduct(bySlug);
    }
    const store = loadLocalDB();
    const p = store.products.find((x) => x._id === String(id) || x.slug === String(id));
    return normalizeProduct(p);
  },
  async createProduct(data) {
    const slug =
      data.slug ||
      `${data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
    const payload = {
      ...data,
      slug,
      price: Number(data.price),
      mrp: Number(data.mrp || data.price),
      stock: Number(data.stock ?? 20),
      rating: Number(data.rating ?? 4.3),
      assured: data.assured !== undefined ? Boolean(data.assured) : true,
      featured: Boolean(data.featured),
      flashDeal: Boolean(data.flashDeal),
      images: data.images?.length ? data.images : [data.image],
      highlights: data.highlights?.length ? data.highlights : ['Verified quality by Lynxes', 'Easy 7-day replacement'],
      reviews: [],
    };
    if (isMongoConnected()) {
      const doc = await Product.create(payload);
      return normalizeProduct(doc);
    }
    const store = loadLocalDB();
    const now = new Date().toISOString();
    const item = { _id: `prod-${createId()}`, ...payload, createdAt: now, updatedAt: now };
    store.products.unshift(item);
    saveLocalDB();
    return normalizeProduct(item);
  },
  async updateProduct(id, data) {
    if (isMongoConnected()) {
      const doc = await Product.findByIdAndUpdate(id, data, { new: true });
      return normalizeProduct(doc);
    }
    const store = loadLocalDB();
    const idx = store.products.findIndex((p) => p._id === String(id));
    if (idx === -1) return null;
    store.products[idx] = { ...store.products[idx], ...data, updatedAt: new Date().toISOString() };
    saveLocalDB();
    return normalizeProduct(store.products[idx]);
  },
  async deleteProduct(id) {
    if (isMongoConnected()) {
      const res = await Product.findByIdAndDelete(id);
      return Boolean(res);
    }
    const store = loadLocalDB();
    const idx = store.products.findIndex((p) => p._id === String(id));
    if (idx === -1) return false;
    store.products.splice(idx, 1);
    saveLocalDB();
    return true;
  },
  async addReview(productId, review) {
    if (isMongoConnected()) {
      const prod = await Product.findById(productId);
      if (!prod) return null;
      prod.reviews.unshift(review);
      prod.reviewCount = (prod.reviewCount || 0) + 1;
      const sum = prod.reviews.reduce((s, r) => s + Number(r.rating), 0);
      prod.rating = Number((sum / prod.reviews.length).toFixed(1));
      await prod.save();
      return normalizeProduct(prod);
    }
    const store = loadLocalDB();
    const prod = store.products.find((p) => p._id === String(productId) || p.slug === String(productId));
    if (!prod) return null;
    prod.reviews = prod.reviews || [];
    prod.reviews.unshift({ _id: createId(), ...review, createdAt: new Date().toISOString() });
    prod.reviewCount = (prod.reviewCount || 0) + 1;
    const sum = prod.reviews.reduce((s, r) => s + Number(r.rating), 0);
    prod.rating = Number((sum / prod.reviews.length).toFixed(1));
    saveLocalDB();
    return normalizeProduct(prod);
  },

  // ---- CARTS ----
  async getCart(userId) {
    if (isMongoConnected()) {
      const cart = await Cart.findOne({ userId: String(userId) });
      return cart ? cart.items : [];
    }
    const store = loadLocalDB();
    const cart = store.carts.find((c) => c.userId === String(userId));
    return cart ? cart.items : [];
  },
  async saveCart(userId, items) {
    if (isMongoConnected()) {
      await Cart.findOneAndUpdate(
        { userId: String(userId) },
        { userId: String(userId), items },
        { upsert: true, new: true }
      );
      return items;
    }
    const store = loadLocalDB();
    const idx = store.carts.findIndex((c) => c.userId === String(userId));
    if (idx === -1) store.carts.push({ userId: String(userId), items });
    else store.carts[idx].items = items;
    saveLocalDB();
    return items;
  },

  // ---- ORDERS ----
  async listOrders(userId = null) {
    if (isMongoConnected()) {
      const q = userId ? { userId: String(userId) } : {};
      const docs = await Order.find(q).sort({ createdAt: -1 });
      return docs.map((d) => ({ ...d.toObject(), _id: String(d._id) }));
    }
    const store = loadLocalDB();
    const list = userId ? store.orders.filter((o) => o.userId === String(userId)) : store.orders;
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  async createOrder(orderData) {
    const orderNumber = `LYX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (isMongoConnected()) {
      const doc = await Order.create({ ...orderData, orderNumber });
      return { ...doc.toObject(), _id: String(doc._id) };
    }
    const store = loadLocalDB();
    const now = new Date().toISOString();
    const order = { _id: `ord-${createId()}`, orderNumber, ...orderData, createdAt: now, updatedAt: now };
    store.orders.unshift(order);
    saveLocalDB();
    return order;
  },
  async updateOrderStatus(orderId, status) {
    if (isMongoConnected()) {
      const doc = await Order.findByIdAndUpdate(orderId, { status }, { new: true });
      return doc ? { ...doc.toObject(), _id: String(doc._id) } : null;
    }
    const store = loadLocalDB();
    const order = store.orders.find((o) => o._id === String(orderId));
    if (!order) return null;
    order.status = status;
    order.updatedAt = new Date().toISOString();
    saveLocalDB();
    return order;
  },
};
