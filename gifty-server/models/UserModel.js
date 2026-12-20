import mongoose from "mongoose";

const UserSchema = mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  userType: { type: String, default: "customer" }, // "customer" or "admin"
});

const UserModel = mongoose.model("users", UserSchema);
export default UserModel;
