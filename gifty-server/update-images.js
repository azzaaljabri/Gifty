// Run:  npm run update-images
// Gives the 22 newer products their own photo (free photos from Pexels).
// Only changes the "image" field of those products - users, orders and zones are NOT touched.
import mongoose from "mongoose";
import dotenv from "dotenv";
import ProductModel from "./models/ProductModel.js";

dotenv.config();
const connectString =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/giftyDb";

const pexels = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600`;

const photos = [
  ["White Teddy Bear", 754178],
  ["Black Teddy Bear", 20577906],
  ["Pink Teddy Bear", 747782],
  ["Giant Teddy Bear", 35153245],
  ["Pink Rose Bouquet", 2014698],
  ["White Lily Bouquet", 17406650],
  ["Sunflower Bouquet", 1562262],
  ["Tulip Mix Bouquet", 36580678],
  ["Dates & Sweets Hamper", 18502900],
  ["Fruit Basket", 235294],
  ["Coffee Lover Hamper", 40235682],
  ["Baby Shower Hamper", 35727374],
  ["Decorative Vase", 6580016],
  ["Wooden Name Sign", 713769],
  ["Birthday Surprise Box", 7910901],
  ["Eid Gift Box", 7249217],
  ["Graduation Gift Box", 7843002],
  ["Mini Treats Box", 7407224],
  ["Oud Perfume", 11482458],
  ["Bakhoor Set", 17860008],
  ["Skincare Set", 13516791],
  ["Makeup Pouch Set", 3373739],
];

const run = async () => {
  await mongoose.connect(connectString);
  let updated = 0;
  for (const [name, id] of photos) {
    const result = await ProductModel.updateOne({ name }, { image: pexels(id) });
    updated += result.modifiedCount;
  }
  console.log(`Pictures updated for ${updated} products`);
  await mongoose.disconnect();
};

run().catch((err) => {
  console.log(err);
  process.exit(1);
});
