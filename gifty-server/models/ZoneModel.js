import mongoose from "mongoose";

// Collection 3: zones (the areas of Oman that Gifty delivers to from its Muscat warehouse)
// The customer's real location decides which zone they are in.
const ZoneSchema = mongoose.Schema({
  name: { type: String, required: true }, // governorate, e.g. "Muscat"
  centre: { type: String, required: true }, // main town, e.g. "Muscat"
  lat: { type: Number, required: true }, // GPS position of the zone's centre
  lng: { type: Number, required: true },
  isActive: { type: Boolean, default: true }, // false = we don't deliver there yet
  addedOn: { type: Date, default: Date.now },
});

const ZoneModel = mongoose.model("zones", ZoneSchema);
export default ZoneModel;
