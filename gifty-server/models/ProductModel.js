import mongoose from "mongoose";

// Collection 1: products  (Text, Number, Boolean, Date)
const ProductSchema = mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, default: "" },
  image: { type: String, default: "/images/gift-box.webp" },
  price: { type: Number, required: true },
  stock: { type: Number, required: true },
  available: { type: Boolean, default: true },
  addedOn: { type: Date, default: Date.now },
});

const ProductModel = mongoose.model("products", ProductSchema);
export default ProductModel;
