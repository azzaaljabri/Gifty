# Gifty - Online Gift Shop (CSSE4103 Full Stack Web Development)

MERN app: MongoDB, Express, React (Vite), Node.js, Redux Toolkit.

```
gifty/
├── gifty-server/        Express API (index.js), Mongoose models, seed.js, Dockerfile
├── gifty-client/        React app: pages/, components/, features/ (Redux slices), validations/, tests/
└── docker-compose.yml   runs server + client together (database on Atlas)
```

## 1. Run locally (without Docker)

**Server**
```bash
cd gifty-server
npm install
cp .env.example .env      # put your MongoDB Atlas link in MONGO_URI (or leave it to use local MongoDB)
npm run seed              # fills the database (run once)
npm run dev               # http://localhost:3001
```

**Client** (new terminal)
```bash
cd gifty-client
npm install
npm run dev               # http://localhost:5173
npm test                  # runs the 5 automated tests
```

Admin login (created by seed): `admin` or `admin@gifty.com` / `admin123` (change it before deploying).

## 2. Run with Docker (Week 15 demo - same as the PostIT lab guide)
```bash
# Docker Desktop must show "Engine running"; stop any local npm run dev server first
docker compose up -d --build
docker compose ps
docker compose logs server     # should show "MongoDB connected"
```
The database stays on MongoDB Atlas (not in Docker); the server reads MONGO_URI from gifty-server/.env.
Open http://localhost:8080 (API: http://localhost:3001/getProducts)

## 3. Deploy (public link)
1. **Database:** MongoDB Atlas free cluster → copy the connection string → Network Access: allow 0.0.0.0/0.
2. **Server:** Render.com → New Web Service → connect GitHub repo → Root directory `gifty-server`,
   Build `npm install`, Start `node index.js`, Environment variable `MONGO_URI=<Atlas link>`.
   Run `npm run seed` once from your laptop with the same MONGO_URI in `.env`.
3. **Client:** Render Static Site (or Netlify/Vercel) → Root directory `gifty-client`,
   Build `npm install && npm run build`, Publish directory `dist`,
   Environment variable `VITE_API_URL=<your Render server link>`.
   Add a rewrite rule `/*` → `/index.html` so page refresh works.

The live site must be **https** for the browser to allow location (Render/Netlify/Vercel give https automatically).

## Handbook checklist
| Requirement | Where |
|---|---|
| TextBox, Button, Dropdown, Radio, Checkbox, Date-picker, Navbar + search | Payment.jsx, Admin.jsx, Products.jsx, Header.jsx |
| Redux Toolkit (sync + async) | features/CartSlice.js (sync), UserSlice / ProductSlice / OrderSlice (async thunks) |
| 3 collections, 5+ docs, Text/Number/Boolean/Date | products (30), orders (5), zones (11) - see seed.js |
| Server-side validation + business logic | index.js: validateProduct, /register, /placeOrder (prices from DB, stock check, delivery fee) |
| Location-Based Service | Payment.jsx "Use my location" → /deliveryQuote: nearest zone (Haversine) → fee (OMR 1 Muscat / OMR 2 outside, free from 30) + delivery time (same day Muscat / next day outside) + earliest date; distance from the Muscat warehouse saved with the order |
| 4+ automated tests | gifty-client/src/tests/Gifty.test.jsx (5 tests, Vitest + React Testing Library) |
| Docker | Dockerfiles + docker-compose.yml |
| About the Developers | pages/About.jsx |

## API
| Method | Route | Purpose |
|---|---|---|
| POST | /register, /login | users (bcrypt) |
| GET | /getProducts | list products |
| POST | /addProduct | add (validated) |
| PUT | /updateProduct/:id | update (validated) |
| DELETE | /deleteProduct/:id | delete |
| GET | /getZones | delivery zones |
| POST | /deliveryQuote | distance from warehouse + fee + zone + earliest date from lat/lng |
| POST | /placeOrder | validates, recalculates totals, reduces stock |
| GET | /getOrders, /getMyOrders/:email | orders |
| PUT | /updateOrderStatus/:id | admin changes status |
