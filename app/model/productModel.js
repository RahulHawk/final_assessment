const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ProductSchema = new Schema({
  title: {
    type: String,
    required: true
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: "Category"
  },
  description: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: "" 
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true 
});

const Product = mongoose.model('Product', ProductSchema);
module.exports = Product;