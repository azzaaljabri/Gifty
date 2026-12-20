// Backend address. Locally it is http://localhost:3001
// When deployed, set VITE_API_URL to the live server link before "npm run build"
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

// show prices like "OMR 8.500"
export const omr = (n) => `OMR ${Number(n).toFixed(3)}`;

export const CATEGORIES = ["Flowers", "Hampers", "Toys", "Home", "Gift Boxes", "Beauty"];
