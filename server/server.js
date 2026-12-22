import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { connectDB, isMongoConnected } from './config/db.js';
import { initSeedData } from './data/store.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));

// Health check & runtime info
app.get('/api/health', (_req, res) => {
  res.json({
    service: 'Lynxes E-Commerce API',
    tagline: 'QUITE GOOD',
    status: 'ok',
    database: isMongoConnected() ? 'MongoDB (Mongoose)' : 'Local Persistent JSON Store',
    timestamp: new Date().toISOString(),
  });
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Serve built React frontend in production if present
const clientDist = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ message: 'API route not found.' });
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

async function start() {
  await connectDB();
  await initSeedData();
  app.listen(PORT, () => {
    console.log(`\n🦁 Lynxes API running on http://localhost:${PORT}`);
    console.log(`   Mode: ${isMongoConnected() ? 'MongoDB' : 'Zero-Config Local JSON Store'}`);
    console.log(`   Demo User:  demo@lynxes.in  / lynxes123`);
    console.log(`   Demo Admin: admin@lynxes.in / admin123\n`);
  });
}

start();
