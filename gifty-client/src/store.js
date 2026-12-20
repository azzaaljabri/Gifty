import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./features/UserSlice";
import productReducer from "./features/ProductSlice";
import cartReducer from "./features/CartSlice";
import orderReducer from "./features/OrderSlice";

export const store = configureStore({
  reducer: {
    users: userReducer,
    products: productReducer,
    cart: cartReducer,
    orders: orderReducer,
  },
});
