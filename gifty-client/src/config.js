export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export const omr = (n) => `OMR ${Number(n).toFixed(3)}`;

export const CATEGORIES = ["Flowers", "Hampers", "Toys", "Home", "Gift Boxes", "Beauty"];
