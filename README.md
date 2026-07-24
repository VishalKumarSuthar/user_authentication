# Product Manager Frontend

A responsive React frontend for an Express product CRUD API.

## Install and run

```bash
npm install
npm run dev
```

Vite prints the local frontend URL (normally `http://localhost:5173`). The API URL is configured in `.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

After changing an environment variable, restart the Vite development server.

## Backend requirements

A ready-to-run demo Express API is included in `backend/`. It uses in-memory data, so changes reset whenever the server restarts.

```bash
cd backend
npm install
npm start
```

It runs on port `5000` and exposes these routes:

```text
GET    /api/products
GET    /api/products/:id
POST   /api/products
PUT    /api/products/:id
DELETE /api/products/:id
```

The backend must allow requests from the frontend. Install and enable CORS in the Express project:

```bash
npm install cors
```

```javascript
const cors = require("cors");

app.use(cors());
```

For a restricted production configuration, pass the deployed frontend origin to the `cors` middleware instead of allowing every origin.

## Production build

```bash
npm run build
npm run preview
```

The optimized output is written to `dist/`.
