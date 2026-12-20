import { createSlice } from "@reduxjs/toolkit";

// Synchronous Redux state (no API calls) - the shopping cart
const initialState = {
  items: [], // { productId, name, price, image, qty, stock }
};

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const p = action.payload;
      const item = state.items.find((i) => i.productId === p._id);
      if (item) {
        if (item.qty < p.stock) item.qty += 1; // can't add more than the stock
      } else {
        state.items.push({
          productId: p._id, name: p.name, price: p.price,
          image: p.image, stock: p.stock, qty: 1,
        });
      }
    },
    setQty: (state, action) => {
      const { productId, qty } = action.payload;
      const item = state.items.find((i) => i.productId === productId);
      if (item) item.qty = Math.min(Math.max(1, Number(qty) || 1), item.stock);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.productId !== action.payload);
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

// helper used by Cart and Payment pages (the server recalculates it again)
export const cartSubtotal = (items) => items.reduce((sum, i) => sum + i.price * i.qty, 0);

export const { addToCart, setQty, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
