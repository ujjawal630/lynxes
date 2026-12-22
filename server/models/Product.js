import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true },
    comment: { type: String, required: true },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    brand: { type: String, required: true, index: true },
    category: { type: String, required: true, index: true },
    subCategory: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 4.3, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    assured: { type: Boolean, default: true },
    stock: { type: Number, default: 25 },
    featured: { type: Boolean, default: false },
    flashDeal: { type: Boolean, default: false },
    highlights: [{ type: String }],
    description: { type: String, required: true },
    specs: { type: Map, of: String, default: {} },
    variants: {
      colors: [{ type: String }],
      sizes: [{ type: String }],
    },
    image: { type: String, required: true },
    images: [{ type: String }],
    seller: { type: String, default: 'Lynxes Retail Pvt. Ltd.' },
    deliveryDays: { type: Number, default: 2 },
    reviews: [reviewSchema],
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', brand: 'text', category: 'text', description: 'text' });

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
