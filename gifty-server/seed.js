// Run once:  npm run seed
// Fills the database with sample data (each collection has 5+ documents)
// WARNING: deletes all users, products, orders and zones first
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";

import UserModel from "./models/UserModel.js";
import ProductModel from "./models/ProductModel.js";
import OrderModel from "./models/OrderModel.js";
import ZoneModel from "./models/ZoneModel.js";

dotenv.config();
const connectString =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/giftyDb";

// 5 products in each of the 6 categories (30 in total).
// The 8 original products use our own photos in public/images; the others use free Pexels photos.
// The admin can upload a different photo for any product from the Admin page.
// Free photos from Pexels (pexels.com, free to use) for products without their own picture
const pexels = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600`;

const FLOWERS = "/images/flower-bouquet.webp";
const HAMPER = "/images/chocolate-hamper.webp";
const BEAR = "/images/teddy-bear.avif";
const BOX = "/images/gift-box.webp";
const PERFUME = "/images/perfume-set.jpg";

const products = [
  // ---- Flowers ----
  { name: "Red Rose Bouquet", category: "Flowers", price: 15, stock: 20, image: FLOWERS,
    description: "A classic bouquet of fresh red roses, wrapped and ready to give." },
  { name: "Pink Rose Bouquet", category: "Flowers", price: 14, stock: 18, image: pexels(2014698),
    description: "Soft pink roses with baby's breath for a gentle, sweet message." },
  { name: "White Lily Bouquet", category: "Flowers", price: 16, stock: 12, image: pexels(17406650),
    description: "Elegant white lilies that suit congratulations and new beginnings." },
  { name: "Sunflower Bouquet", category: "Flowers", price: 12, stock: 15, image: pexels(1562262),
    description: "Bright sunflowers to bring a big smile and lots of sunshine." },
  { name: "Tulip Mix Bouquet", category: "Flowers", price: 18, stock: 10, image: pexels(36580678),
    description: "A colourful mix of tulips in a beautiful wrap." },

  // ---- Hampers ----
  { name: "Chocolate Hamper", category: "Hampers", price: 12, stock: 15, image: HAMPER,
    description: "A basket of assorted chocolates and sweets for any celebration." },
  { name: "Dates & Sweets Hamper", category: "Hampers", price: 15, stock: 14, image: pexels(18502900),
    description: "Premium Omani dates with traditional sweets, perfect for Eid visits." },
  { name: "Fruit Basket", category: "Hampers", price: 13, stock: 10, image: pexels(235294),
    description: "A fresh mix of seasonal fruits in a woven basket." },
  { name: "Coffee Lover Hamper", category: "Hampers", price: 17, stock: 12, image: pexels(40235682),
    description: "Arabic coffee, a pair of cups and treats for a coffee fan." },
  { name: "Baby Shower Hamper", category: "Hampers", price: 20, stock: 8, image: pexels(35727374),
    description: "Soft baby items and sweets to welcome a new little one." },

  // ---- Toys ----
  { name: "White Teddy Bear", category: "Toys", price: 8, stock: 25, image: pexels(754178),
    description: "A soft white teddy bear with a red ribbon." },
  { name: "Brown Teddy Bear", category: "Toys", price: 8, stock: 30, image: BEAR,
    description: "A classic cuddly brown bear with a cosy scarf." },
  { name: "Black Teddy Bear", category: "Toys", price: 8.5, stock: 20, image: pexels(20577906),
    description: "A stylish black teddy bear with a satin bow." },
  { name: "Pink Teddy Bear", category: "Toys", price: 9, stock: 20, image: pexels(747782),
    description: "A sweet pink bear holding a little heart." },
  { name: "Giant Teddy Bear", category: "Toys", price: 25, stock: 6, image: pexels(35153245),
    description: "A big 1-metre teddy bear for a gift they will never forget." },

  // ---- Home ----
  { name: "Scented Candle", category: "Home", price: 8.5, stock: 25, image: "/images/scented-candle.jpg",
    description: "Calming lavender candle in a glass jar, about 30 hours of burn time." },
  { name: "Photo Frame", category: "Home", price: 7, stock: 18, image: "/images/photo-frame.jpg",
    description: "A classic frame to keep a favourite memory on the desk or wall." },
  { name: "Custom Mug", category: "Home", price: 5.5, stock: 40, image: "/images/custom-mug.jpg",
    description: "A ceramic mug that can carry a name or a short message." },
  { name: "Decorative Vase", category: "Home", price: 11, stock: 10, image: pexels(6580016),
    description: "A modern ceramic vase that brightens any room." },
  { name: "Wooden Name Sign", category: "Home", price: 10, stock: 12, image: pexels(713769),
    description: "A wooden sign with a name or short phrase of your choice." },

  // ---- Gift Boxes ----
  { name: "Classic Gift Box", category: "Gift Boxes", price: 14, stock: 12, image: BOX,
    description: "An elegant box with a satin ribbon, filled with surprise treats." },
  { name: "Birthday Surprise Box", category: "Gift Boxes", price: 16, stock: 10, image: pexels(7910901),
    description: "Balloons, candles and sweets to make a birthday special." },
  { name: "Eid Gift Box", category: "Gift Boxes", price: 18, stock: 15, image: pexels(7249217),
    description: "A festive box of dates, sweets and a small bakhoor gift." },
  { name: "Graduation Gift Box", category: "Gift Boxes", price: 15, stock: 10, image: pexels(7843002),
    description: "A celebration box with a keepsake to mark the big day." },
  { name: "Mini Treats Box", category: "Gift Boxes", price: 9, stock: 20, image: pexels(7407224),
    description: "A small box of chocolates and treats, perfect as a quick thank you." },

  // ---- Beauty ----
  { name: "Perfume Set", category: "Beauty", price: 18, stock: 10, image: PERFUME,
    description: "A luxury set of mini fragrances in a beautiful gift case." },
  { name: "Oud Perfume", category: "Beauty", price: 22, stock: 8, image: pexels(11482458),
    description: "A rich oud fragrance in an elegant bottle." },
  { name: "Bakhoor Set", category: "Beauty", price: 12, stock: 15, image: pexels(17860008),
    description: "Traditional Omani bakhoor with a small burner." },
  { name: "Skincare Set", category: "Beauty", price: 16, stock: 12, image: pexels(13516791),
    description: "Gentle cleanser, cream and serum in a gift pouch." },
  { name: "Makeup Pouch Set", category: "Beauty", price: 14, stock: 10, image: pexels(3373739),
    description: "A pretty pouch with lip gloss, mascara and a mirror." },
].map((p) => ({
  ...p,
  available: true,
  addedOn: new Date("2026-11-01"),
}));

// Delivery zones = Oman's 11 governorates (centre = main town's GPS position).
// All orders ship from the Muscat warehouse (same day in Muscat, next day elsewhere).
const zones = [
  { name: "Muscat", centre: "Muscat", lat: 23.588, lng: 58.3829, isActive: true },
  { name: "North Al Batinah", centre: "Sohar", lat: 24.347, lng: 56.73, isActive: true },
  { name: "South Al Batinah", centre: "Rustaq", lat: 23.3908, lng: 57.4244, isActive: true },
  { name: "Ad Dakhiliyah", centre: "Nizwa", lat: 22.9333, lng: 57.5333, isActive: true },
  { name: "North Ash Sharqiyah", centre: "Ibra", lat: 22.6906, lng: 58.5334, isActive: true },
  { name: "South Ash Sharqiyah", centre: "Sur", lat: 22.5667, lng: 59.5289, isActive: true },
  { name: "Adh Dhahirah", centre: "Ibri", lat: 23.2257, lng: 56.5157, isActive: true },
  { name: "Al Buraimi", centre: "Al Buraimi", lat: 24.25, lng: 55.793, isActive: true },
  { name: "Al Wusta", centre: "Haima", lat: 19.959, lng: 56.2757, isActive: true },
  { name: "Dhofar", centre: "Salalah", lat: 17.0151, lng: 54.0924, isActive: true },
  { name: "Musandam", centre: "Khasab", lat: 26.18, lng: 56.24, isActive: false }, // not delivering yet
].map((z) => ({ ...z, addedOn: new Date("2026-11-01") }));

const orders = [
  ["Aisha Al Balushi", "aisha@example.com", "91234567", "Al Khuwair, Way 3021", "Brown Teddy Bear", 8, 2, "Card", true, "Delivered", "Muscat", 2.1],
  ["Salim Al Harthy", "salim@example.com", "92345678", "Seeb, Al Hail South", "Red Rose Bouquet", 15, 1, "Cash on Delivery", false, "Pending", "Muscat", 22.4],
  ["Maryam Al Rawahi", "maryam@example.com", "93456789", "Sohar, Falaj Al Qabail", "Perfume Set", 18, 1, "Card", true, "Out for delivery", "North Al Batinah", 196.3],
  ["Khalid Al Amri", "khalid@example.com", "94567890", "Nizwa, Firq", "Custom Mug", 5.5, 3, "Cash on Delivery", true, "Delivered", "Ad Dakhiliyah", 128.9],
  ["Fatma Al Hinai", "fatma@example.com", "95678901", "Salalah, Al Saada", "Chocolate Hamper", 12, 1, "Card", true, "Pending", "Dhofar", 868.5],
].map(([customerName, email, phone, address, name, price, qty, paymentMethod, isPaid, status, zoneName, distanceKm], i) => {
  const subtotal = price * qty;
  // same rule as the server: 1 OMR in Muscat, 2 OMR outside Muscat, free from 30 OMR
  const deliveryFee = subtotal >= 30 ? 0 : zoneName === "Muscat" ? 1 : 2;
  return {
    customerName, email, phone, address,
    items: [{ productId: "", name, price, qty }],
    subtotal, deliveryFee, total: subtotal + deliveryFee,
    paymentMethod, isPaid, status, zoneName, distanceKm,
    deliveryDate: new Date(`2026-12-${10 + i}`),
    orderDate: new Date(`2026-12-${5 + i}`),
  };
});

const run = async () => {
  await mongoose.connect(connectString);

  // remove the old "stores" collection (from when Gifty had branches) if it is still there
  await mongoose.connection.db.dropCollection("stores").catch(() => {});
  await Promise.all([
    UserModel.deleteMany({}), ProductModel.deleteMany({}),
    OrderModel.deleteMany({}), ZoneModel.deleteMany({}),
  ]);

  const saved = await ProductModel.insertMany(products);
  orders.forEach((o) => {
    o.items[0].productId = saved.find((p) => p.name === o.items[0].name)._id;
  });
  await ZoneModel.insertMany(zones);
  await OrderModel.insertMany(orders);

  // admin account for the Admin page (change this password before deploying)
  await UserModel.create({
    name: "Gifty Admin",
    username: "admin",
    email: "admin@gifty.com",
    phone: "90000000",
    password: await bcrypt.hash("admin123", 10),
    userType: "admin",
  });

  console.log("Seed done: 30 products, 11 zones, 5 orders, 1 admin");
  await mongoose.disconnect();
};

run().catch((err) => {
  console.log(err);
  process.exit(1);
});
