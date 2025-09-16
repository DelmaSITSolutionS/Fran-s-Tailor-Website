const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productName: {
    type: String,
    required: [true, 'Product name is required.'],
    trim: true,
    unique: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required.'],
  },
  // This links to the Variant model for the default display
  defaultVariant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Variant',
  },
  // Average rating for the product
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);