import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { API_URL } from "../config";

const initialState = {
  products: [],
  isLoading: false,
  isError: false,
  message: "",
};

export const getProducts = createAsyncThunk("products/getProducts", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/getProducts`);
    return response.data.products;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Server not reachable");
  }
});

export const addProduct = createAsyncThunk("products/addProduct", async (productData, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${API_URL}/addProduct`, productData);
    return response.data.product;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Server not reachable");
  }
});

export const updateProduct = createAsyncThunk("products/updateProduct", async (productData, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${API_URL}/updateProduct/${productData._id}`, productData);
    return response.data.product;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Server not reachable");
  }
});

export const deleteProduct = createAsyncThunk("products/deleteProduct", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${API_URL}/deleteProduct/${id}`);
    return response.data.id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Server not reachable");
  }
});

export const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getProducts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.products = action.payload;
      })
      .addCase(getProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.isError = false;
        state.message = "Product added";
        state.products.unshift(action.payload);
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.isError = false;
        state.message = "Product updated";
        const i = state.products.findIndex((p) => p._id === action.payload._id);
        if (i > -1) state.products[i] = action.payload;
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.isError = false;
        state.message = "Product deleted";
        state.products = state.products.filter((p) => p._id !== action.payload);
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export default productSlice.reducer;
