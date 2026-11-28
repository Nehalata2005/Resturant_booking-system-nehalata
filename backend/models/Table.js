const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema(
  {
    restaurantId: { type: String, required: true, index: true },
    restaurantName: { type: String, required: true },
    tableNumber: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    zone: { type: String, required: true, trim: true },
    capacity: { type: Number, required: true, min: 1, max: 20 },
    shape: {
      type: String,
      enum: ['round', 'square', 'rectangle', 'booth'],
      default: 'round',
    },
    position: {
      x: { type: Number, required: true, min: 0, max: 100 },
      y: { type: Number, required: true, min: 0, max: 100 },
    },
    features: [{ type: String }],
    status: {
      type: String,
      enum: ['available', 'maintenance'],
      default: 'available',
    },
  },
  { timestamps: true }
);

tableSchema.index({ restaurantId: 1, tableNumber: 1 }, { unique: true });

module.exports = mongoose.model('Table', tableSchema);
