import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { API_URL } from "../config";

const initialState = {
  orders: [],
  quote: null, // distance from the warehouse + fee + zone + earliest date (location-based)
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: "",
};

// Location-based service: send real GPS position, server works out the distance from our warehouse & the fee
export const getDeliveryQuote = createAsyncThunk("orders/getDeliveryQuote", async (data, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${API_URL}/deliveryQuote`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Server not reachable");
  }
});

export const placeOrder = createAsyncThunk("orders/placeOrder", async (orderData, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${API_URL}/placeOrder`, orderData);
    return response.data.order;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Server not reachable");
  }
});

export const getOrders = createAsyncThunk("orders/getOrders", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/getOrders`);
    return response.data.orders;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Server not reachable");
  }
});

export const getMyOrders = createAsyncThunk("orders/getMyOrders", async (email, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/getMyOrders/${email}`);
    return response.data.orders;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Server not reachable");
  }
});

export const updateOrderStatus = createAsyncThunk("orders/updateOrderStatus", async ({ id, status }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${API_URL}/updateOrderStatus/${id}`, { status });
    return response.data.order;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Server not reachable");
  }
});

export const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    resetOrderStatus: (state) => {
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
      state.quote = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getDeliveryQuote.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(getDeliveryQuote.fulfilled, (state, action) => {
        state.isLoading = false;
        state.quote = action.payload;
      })
      .addCase(getDeliveryQuote.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(placeOrder.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(placeOrder.fulfilled, (state) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.message = "Order placed successfully!";
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getOrders.fulfilled, (state, action) => {
        state.orders = action.payload;
      })
      .addCase(getMyOrders.fulfilled, (state, action) => {
        state.orders = action.payload;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const i = state.orders.findIndex((o) => o._id === action.payload._id);
        if (i > -1) state.orders[i] = action.payload;
      });
  },
});

export const { resetOrderStatus } = orderSlice.actions;
export default orderSlice.reducer;
