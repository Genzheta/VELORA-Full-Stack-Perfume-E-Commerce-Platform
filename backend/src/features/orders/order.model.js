const mongoose = require('mongoose');


const cents = { type: Number, required: true, min: 0, validate: Number.isInteger };
const text = { type: String, required: true, trim: true };

const itemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  sku: text,
  name: text,
  unitPriceCents: cents,
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
}, { _id: false });

const addressSchema = new mongoose.Schema({
  recipientName: text,
  phone: text,
  addressLine1: text,
  addressLine2: { type: String, trim: true },
  city: text,
  postalCode: text,
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: { type: [itemSchema], validate: (v) => v.length > 0 },
  subtotalCents: cents,
  deliveryFeeCents: cents,
  totalCents: cents,
  currency: { type: String, default: 'LKR' },
  deliveryAddress: { type: addressSchema, required: true },
  status: {
    type: String,
    enum: ['pending_payment', 'paid', 'processing', 'shipped',
      'delivered', 'cancelled', 'payment_failed', 'expired'],
    default: 'pending_payment',
  },
  reservationExpiresAt: Date,
  checkoutKey: { type: String, required: true },
}, { timestamps: true });

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ userId: 1, checkoutKey: 1 }, { unique: true });

module.exports = mongoose.model('Order', orderSchema);