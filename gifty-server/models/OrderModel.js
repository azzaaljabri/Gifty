import mongoose from "mongoose";

const OrderSchema = mongoose.Schema({
  customerName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  items: [
    {
      productId: String,
      name: String,
      price: Number,
      qty: Number,
    },
  ],
  subtotal: { type: Number, required: true },
  deliveryFee: { type: Number, required: true },
  total: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
  zoneName: { type: String, required: true },
  distanceKm: { type: Number, required: true },
  isPaid: { type: Boolean, default: false },
  status: { type: String, default: "Pending" },
  deliveryDate: { type: Date, required: true },
  orderDate: { type: Date, default: Date.now },
});

const OrderModel = mongoose.model("orders", OrderSchema);
export default OrderModel;
