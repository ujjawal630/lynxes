import mongoose from 'mongoose';

let usingMongo = false;

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log('ℹ️  MONGO_URI not set — running Lynxes in Local Persistent JSON Store mode.');
    usingMongo = false;
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    usingMongo = true;
    console.log(`✅ MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    usingMongo = false;
    console.log(`⚠️  MongoDB unavailable (${err.message}).`);
    console.log('ℹ️  Falling back seamlessly to Local Persistent JSON Store (zero-config demo mode).');
    return false;
  }
}

export function isMongoConnected() {
  return usingMongo && mongoose.connection.readyState === 1;
}
