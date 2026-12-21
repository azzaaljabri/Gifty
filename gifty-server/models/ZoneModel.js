import mongoose from "mongoose";

const ZoneSchema = mongoose.Schema({
  name: { type: String, required: true },
  centre: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
  addedOn: { type: Date, default: Date.now },
});

const ZoneModel = mongoose.model("zones", ZoneSchema);
export default ZoneModel;
