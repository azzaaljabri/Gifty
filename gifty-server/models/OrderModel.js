import mongoose from "mongoose";

// Collection 2: orders  (Text, Number, Boolean, Date)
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
  paymentMethod: { type: String, required: true }, // "Card" or "Cash on Delivery"
  zoneName: { type: String, required: true }, // delivery zone found from the customer's location
  distanceKm: { type: Number, required: true }, // distance from our Muscat warehouse
  isPaid: { type: Boolean, default: false },
  status: { type: String, default: "Pending" }, // Pending, Out for delivery, Delivered
  deliveryDate: { type: Date, required: true },
  orderDate: { type: Date, default: Date.now },
});

const OrderModel = mongoose.model("orders", OrderSchema);
export default OrderModel;
