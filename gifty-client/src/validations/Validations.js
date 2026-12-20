import * as yup from "yup";

export const loginSchema = yup.object().shape({
  identifier: yup.string().min(3, "At least 3 characters").required("Email or username is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
});

export const registerSchema = yup.object().shape({
  name: yup.string().min(3, "Name must be at least 3 characters").required("Name is required"),
  username: yup
    .string()
    .matches(/^[a-zA-Z0-9_]{3,20}$/, "Username must be 3-20 letters, numbers or _")
    .required("Username is required"),
  email: yup.string().email("Not a valid email").required("Email is required"),
  phone: yup
    .string()
    .matches(/^[79]\d{7}$/, "Phone must be 8 digits starting with 7 or 9")
    .required("Phone is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords do not match")
    .required("Please confirm your password"),
});

export const productSchema = yup.object().shape({
  name: yup.string().min(3, "At least 3 characters").required("Name is required"),
  category: yup.string().required("Category is required"),
  price: yup.number().typeError("Price must be a number").positive("Price must be more than 0").max(500, "Max 500 OMR").required("Price is required"),
  stock: yup.number().typeError("Stock must be a number").integer("Whole number only").min(0, "Stock can't be negative").required("Stock is required"),
  description: yup.string(),
  image: yup.string().required("Please choose a picture"),
  available: yup.boolean(),
});

const today = new Date();
today.setHours(0, 0, 0, 0);

export const orderSchema = yup.object().shape({
  customerName: yup.string().min(3, "Name must be at least 3 characters").required("Name is required"),
  phone: yup
    .string()
    .matches(/^[79]\d{7}$/, "Phone must be 8 digits starting with 7 or 9")
    .required("Phone is required"),
  address: yup.string().min(5, "Address is too short").required("Address is required"),
  deliveryDate: yup.date().typeError("Choose a date").min(today, "Date cannot be in the past").required("Choose a date"),
  paymentMethod: yup.string().oneOf(["Card", "Cash on Delivery"]).required(),
  confirm: yup.boolean().oneOf([true], "Please confirm your details"),
});
