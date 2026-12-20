import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";

import userReducer from "../features/UserSlice";
import productReducer from "../features/ProductSlice";
import cartReducer, { addToCart, setQty, cartSubtotal } from "../features/CartSlice";
import orderReducer from "../features/OrderSlice";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Products from "../pages/Products";

const teddy = { _id: "p1", name: "Teddy Bear", category: "Toys", price: 8, stock: 2, image: "", available: true };
const mug = { _id: "p2", name: "Custom Mug", category: "Home", price: 5.5, stock: 40, image: "", available: true };


const makeStore = (products = []) =>
  configureStore({
    reducer: { users: userReducer, products: productReducer, cart: cartReducer, orders: orderReducer },
    preloadedState: { products: { products, isLoading: false, isError: false, message: "" } },
  });

const renderPage = (page, store = makeStore(), route = "/") =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{page}</MemoryRouter>
    </Provider>
  );

describe("Gifty tests", () => {
  // Test 1: Redux cart logic
  it("cart: adding the same product twice increases qty, never above stock", () => {
    let state = cartReducer(undefined, addToCart(teddy));
    state = cartReducer(state, addToCart(teddy));
    state = cartReducer(state, addToCart(teddy)); 

    expect(state.items).toHaveLength(1);
    expect(state.items[0].qty).toBe(2);
  });

  // Test 2: quantity limits + subtotal calculation
  it("cart: quantity is kept between 1 and stock, and subtotal is correct", () => {
    let state = cartReducer(undefined, addToCart(mug));
    state = cartReducer(state, setQty({ productId: "p2", qty: 0 }));
    expect(state.items[0].qty).toBe(1);

    state = cartReducer(state, setQty({ productId: "p2", qty: 3 }));
    state = cartReducer(state, addToCart(teddy));
    expect(cartSubtotal(state.items)).toBe(5.5 * 3 + 8);
  });

  // Test 3: Login form validation (Formik + yup)
  it("login: shows errors for a too-short email/username and password and does not log in", async () => {
    const store = makeStore();
    renderPage(<Login />, store);

    await userEvent.type(screen.getByLabelText("Email or Username"), "ab");
    await userEvent.type(screen.getByLabelText("Password"), "123");
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByText("At least 3 characters")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 6 characters")).toBeInTheDocument();
    expect(store.getState().users.user).toBeNull();
  });

  // Test 4: Register form validation
  it("register: rejects a bad username, a wrong phone number and mismatched passwords", async () => {
    renderPage(<Register />);

    await userEvent.type(screen.getByLabelText("Full Name"), "Aisha Al Balushi");
    await userEvent.type(screen.getByLabelText("Username"), "aisha 99");
    await userEvent.type(screen.getByLabelText("Email Address"), "aisha@example.com");
    await userEvent.type(screen.getByLabelText("Phone Number"), "1234");
    await userEvent.type(screen.getByLabelText("Password"), "secret123");
    await userEvent.type(screen.getByLabelText("Confirm Password"), "secret999");
    await userEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(await screen.findByText("Phone must be 8 digits starting with 7 or 9")).toBeInTheDocument();
    expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
    expect(screen.getByText("Username must be 3-20 letters, numbers or _")).toBeInTheDocument();
    expect(screen.queryByText("Not a valid email")).not.toBeInTheDocument();
  });

  // Test 5: Products search + category filter
  it("products: search from the URL and category dropdown filter the list", async () => {
    renderPage(<Products />, makeStore([teddy, mug]), "/products?q=mug");

    expect(screen.getByText("Custom Mug")).toBeInTheDocument();
    expect(screen.queryByText("Teddy Bear")).not.toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText("Search gifts"));
    await userEvent.selectOptions(screen.getByLabelText("Category"), "Toys");
    expect(screen.getByText("Teddy Bear")).toBeInTheDocument();
    expect(screen.queryByText("Custom Mug")).not.toBeInTheDocument();
  });
});
