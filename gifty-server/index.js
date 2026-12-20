import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcrypt";
import dotenv from "dotenv";

import UserModel from "./models/UserModel.js";
import ProductModel from "./models/ProductModel.js";
import OrderModel from "./models/OrderModel.js";
import ZoneModel from "./models/ZoneModel.js";

dotenv.config();

const app = express();
app.use(express.json({ limit: "5mb" })); // bigger limit so product pictures can be uploaded
app.use(cors());

const connectString =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/giftyDb";

mongoose
  .connect(connectString)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB error: " + err));

/* ------------------------------------------------------------------
   Business-logic helpers (all calculations happen on the server)
------------------------------------------------------------------- */
const CATEGORIES = ["Flowers", "Hampers", "Toys", "Home", "Gift Boxes", "Beauty"];
const PAYMENT_METHODS = ["Card", "Cash on Delivery"];
const FREE_DELIVERY_FROM = 30; // OMR - free delivery from this order total
const FEE_IN_MUSCAT = 1; // OMR - delivery inside Muscat
const FEE_OUTSIDE_MUSCAT = 2; // OMR - delivery anywhere else in Oman
const DAYS_IN_MUSCAT = 0; // same-day delivery inside Muscat
const DAYS_OUTSIDE_MUSCAT = 1; // next-day delivery anywhere else in Oman

// Distance between two GPS points in km (Haversine formula)
const distanceKm = (lat1, lng1, lat2, lng2) => {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const round3 = (n) => Math.round(n * 1000) / 1000; // OMR has 3 decimals (baisa)

// Gifty is an online shop: every order is shipped from ONE warehouse in Muscat
const WAREHOUSE = { name: "Gifty Warehouse, Muscat", lat: 23.588, lng: 58.406 };

const MAX_KM_FROM_ZONE = 250; // further than this from every zone = outside Oman

// Location-Based Service: find which delivery zone the customer is in.
// The zone whose centre is closest to the customer's real GPS position wins.
const findZone = async (lat, lng) => {
  const zones = await ZoneModel.find();
  let best = null;
  zones.forEach((z) => {
    const km = distanceKm(lat, lng, z.lat, z.lng);
    if (!best || km < best.km) best = { zone: z, km };
  });
  if (!best || best.km > MAX_KM_FROM_ZONE)
    return { error: "Sorry, we only deliver inside Oman" };
  if (!best.zone.isActive)
    return { error: `Sorry, we don't deliver to ${best.zone.name} yet` };
  return { zone: best.zone };
};

// Distance from the warehouse to the customer, rounded to 0.1 km
const kmFromWarehouse = (lat, lng) =>
  Math.round(distanceKm(WAREHOUSE.lat, WAREHOUSE.lng, lat, lng) * 10) / 10;

// Delivery fee: 1 OMR inside Muscat, 2 OMR outside Muscat,
// free for orders of OMR 30 or more
const deliveryFeeFor = (zone, subtotal) => {
  if (subtotal >= FREE_DELIVERY_FROM) return 0;
  return zone.name === "Muscat" ? FEE_IN_MUSCAT : FEE_OUTSIDE_MUSCAT;
};

// Delivery time: same day inside Muscat, next day outside Muscat
const deliveryDaysFor = (zone) => (zone.name === "Muscat" ? DAYS_IN_MUSCAT : DAYS_OUTSIDE_MUSCAT);

// Earliest delivery date = today + the delivery days, as "YYYY-MM-DD"
const earliestDate = (zone) => {
  const d = new Date();
  d.setDate(d.getDate() + deliveryDaysFor(zone));
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const validLocation = (lat, lng) =>
  typeof lat === "number" &&
  typeof lng === "number" &&
  lat >= -90 && lat <= 90 &&
  lng >= -180 && lng <= 180;

const validateProduct = (p) => {
  if (!p.name || p.name.trim().length < 3) return "Product name must be at least 3 characters";
  if (!CATEGORIES.includes(p.category)) return "Invalid category";
  if (typeof p.price !== "number" || p.price <= 0 || p.price > 500) return "Price must be between 0 and 500 OMR";
  if (!Number.isInteger(p.stock) || p.stock < 0) return "Stock must be a whole number 0 or more";
  // picture: one of our /images files, an uploaded picture (data:image/...) or a photo link (https://...)
  const img = p.image;
  if (typeof img !== "string" || !(img.startsWith("/images/") || img.startsWith("data:image/") || img.startsWith("https://")))
    return "Please choose a product picture";
  if (p.image.length > 3 * 1024 * 1024) return "Picture is too large (max 2 MB)";
  return null;
};

/* ------------------------------------------------------------------
   Users
------------------------------------------------------------------- */
app.post("/register", async (req, res) => {
  try {
    const { name, username, email, phone, password } = req.body;

    if (!name || name.trim().length < 3)
      return res.status(400).json({ message: "Name must be at least 3 characters" });
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username || ""))
      return res.status(400).json({ message: "Username must be 3-20 letters, numbers or _" });
    if (!/^\S+@\S+\.\S+$/.test(email || ""))
      return res.status(400).json({ message: "Invalid email" });
    if (!/^[79]\d{7}$/.test(phone || ""))
      return res.status(400).json({ message: "Phone must be 8 digits starting with 7 or 9" });
    if (!password || password.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters" });

    const exists = await UserModel.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email already registered" });
    const taken = await UserModel.findOne({ username: username.toLowerCase() });
    if (taken) return res.status(409).json({ message: "Username already taken" });

    const hpass = await bcrypt.hash(password, 10);
    const user = new UserModel({
      name: name.trim(),
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      phone,
      password: hpass,
    });
    await user.save();
    res.status(201).json({ message: "Account created" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/login", async (req, res) => {
  try {
    // the user can sign in with their email OR their username
    const { identifier, password } = req.body;
    const value = (identifier || "").trim().toLowerCase();
    const user = value.includes("@")
      ? await UserModel.findOne({ email: value })
      : await UserModel.findOne({ username: value });
    if (!user) return res.status(401).json({ message: "Invalid email/username or password" });

    const ok = await bcrypt.compare(password || "", user.password);
    if (!ok) return res.status(401).json({ message: "Invalid email/username or password" });

    res.json({
      user: { _id: user._id, name: user.name, username: user.username, email: user.email, phone: user.phone, userType: user.userType },
      message: "Success",
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ------------------------------------------------------------------
   Products (CRUD)
------------------------------------------------------------------- */
app.get("/getProducts", async (req, res) => {
  try {
    const products = await ProductModel.find().sort({ addedOn: -1 });
    res.json({ products });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/addProduct", async (req, res) => {
  try {
    const data = {
      ...req.body,
      price: Number(req.body.price),
      stock: Number(req.body.stock),
    };
    const error = validateProduct(data);
    if (error) return res.status(400).json({ message: error });

    // business rule: a product with no stock cannot be marked available
    data.available = data.stock > 0 ? Boolean(data.available) : false;
    data.price = round3(data.price);

    const product = new ProductModel(data);
    await product.save();
    res.status(201).json({ product, message: "Product added" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/updateProduct/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      price: Number(req.body.price),
      stock: Number(req.body.stock),
    };
    const error = validateProduct(data);
    if (error) return res.status(400).json({ message: error });

    data.available = data.stock > 0 ? Boolean(data.available) : false;
    data.price = round3(data.price);
    delete data._id;

    const product = await ProductModel.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ product, message: "Product updated" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/deleteProduct/:id", async (req, res) => {
  try {
    const product = await ProductModel.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ id: req.params.id, message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ------------------------------------------------------------------
   Delivery zones + Location-Based Service
------------------------------------------------------------------- */
app.get("/getZones", async (req, res) => {
  try {
    const zones = await ZoneModel.find();
    res.json({ zones });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Customer sends real GPS position -> distance from the warehouse, fee, zone and earliest date
app.post("/deliveryQuote", async (req, res) => {
  try {
    const { lat, lng, subtotal } = req.body;
    if (!validLocation(lat, lng))
      return res.status(400).json({ message: "Valid location is required" });

    const result = await findZone(lat, lng);
    if (result.error) return res.status(400).json({ message: result.error });

    const zone = result.zone;
    const km = kmFromWarehouse(lat, lng);
    res.json({
      warehouse: WAREHOUSE.name,
      distanceKm: km,
      zoneName: zone.name,
      deliveryDays: deliveryDaysFor(zone),
      deliveryFee: round3(deliveryFeeFor(zone, Number(subtotal) || 0)),
      earliestDate: earliestDate(zone),
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ------------------------------------------------------------------
   Orders
------------------------------------------------------------------- */
app.post("/placeOrder", async (req, res) => {
  try {
    const { customerName, email, phone, address, deliveryDate, paymentMethod, items, lat, lng } = req.body;

    // ---- server-side validation ----
    if (!customerName || customerName.trim().length < 3)
      return res.status(400).json({ message: "Name must be at least 3 characters" });
    if (!/^[79]\d{7}$/.test(phone || ""))
      return res.status(400).json({ message: "Phone must be 8 digits starting with 7 or 9" });
    if (!address || address.trim().length < 5)
      return res.status(400).json({ message: "Address is too short" });
    if (!PAYMENT_METHODS.includes(paymentMethod))
      return res.status(400).json({ message: "Invalid payment method" });
    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: "Cart is empty" });
    if (!validLocation(lat, lng))
      return res.status(400).json({ message: "Please share your location for delivery" });

    const date = new Date(deliveryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (isNaN(date) || date < today)
      return res.status(400).json({ message: "Delivery date cannot be in the past" });

    // ---- location-based service: which zone is the customer in? ----
    const result = await findZone(lat, lng);
    if (result.error) return res.status(400).json({ message: result.error });
    const zone = result.zone;
    // business rule: the date must leave enough days for delivery to that zone
    if (String(deliveryDate).slice(0, 10) < earliestDate(zone))
      return res.status(400).json({
        message: `The earliest delivery date for ${zone.name} is ${earliestDate(zone)}`,
      });

    // ---- business logic: prices come from the database, not the browser ----
    const orderItems = [];
    let subtotal = 0;
    for (const it of items) {
      const qty = Number(it.qty);
      if (!Number.isInteger(qty) || qty < 1)
        return res.status(400).json({ message: "Invalid quantity" });

      const product = await ProductModel.findById(it.productId);
      if (!product || !product.available)
        return res.status(400).json({ message: "A product in your cart is not available" });
      if (product.stock < qty)
        return res.status(400).json({ message: `Only ${product.stock} left of ${product.name}` });

      subtotal += product.price * qty;
      orderItems.push({ productId: product._id, name: product.name, price: product.price, qty });
    }

    const km = kmFromWarehouse(lat, lng);
    const deliveryFee = round3(deliveryFeeFor(zone, subtotal));

    // reduce stock; mark unavailable when it reaches 0
    for (const it of orderItems) {
      const product = await ProductModel.findById(it.productId);
      product.stock -= it.qty;
      if (product.stock === 0) product.available = false;
      await product.save();
    }

    const order = new OrderModel({
      customerName: customerName.trim(),
      email: (email || "").toLowerCase(),
      phone,
      address: address.trim(),
      items: orderItems,
      subtotal: round3(subtotal),
      deliveryFee,
      total: round3(subtotal + deliveryFee),
      paymentMethod,
      isPaid: paymentMethod === "Card",
      zoneName: zone.name,
      distanceKm: km,
      deliveryDate: date,
    });
    await order.save();
    res.status(201).json({ order, message: "Order placed" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/getOrders", async (req, res) => {
  try {
    const orders = await OrderModel.find().sort({ orderDate: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/getMyOrders/:email", async (req, res) => {
  try {
    const orders = await OrderModel.find({ email: req.params.email.toLowerCase() }).sort({ orderDate: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/updateOrderStatus/:id", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "Out for delivery", "Delivered"].includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const order = await OrderModel.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    if (status === "Delivered") order.isPaid = true; // cash collected on delivery
    await order.save();
    res.json({ order, message: "Status updated" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
