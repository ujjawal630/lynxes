import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    title: { type: String, required: true },
    brand: { type: String, default: '' },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    variant: {
      color: { type: String, default: '' },
      size: { type: String, default: '' },
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    items: [orderItemSchema],
    address: {
      fullName: String,
      phone: String,
      pincode: String,
      street: String,
      city: String,
      state: String,
      label: String,
    },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'CARD', 'COD', 'NETBANKING'],
      default: 'UPI',
    },
    pricing: {
      mrpTotal: Number,
      discount: Number,
      couponCode: { type: String, default: '' },
      couponDiscount: { type: Number, default: 0 },
      deliveryFee: { type: Number, default: 0 },
      finalAmount: Number,
      coinsEarned: { type: Number, default: 0 },
    },
    status: {
      type: String,
      enum: ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
      default: 'Confirmed',
    },
  },
  { timestamps: true }
);

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
