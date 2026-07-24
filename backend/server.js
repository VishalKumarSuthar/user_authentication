const express = require("express");
const cors = require("cors");
const { randomUUID } = require("crypto");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

let products = [
  {
    _id: randomUUID(),
    name: "Wireless Headphones",
    description: "Comfortable over-ear headphones with clear sound and long battery life.",
    price: 89.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80",
    stock: 24,
    createdAt: new Date().toISOString(),
  },
  {
    _id: randomUUID(),
    name: "Minimal Desk Lamp",
    description: "A warm LED desk lamp with adjustable brightness for focused work.",
    price: 44.5,
    category: "Home",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80",
    stock: 12,
    createdAt: new Date().toISOString(),
  },
  {
    _id: randomUUID(),
    name: "Everyday Backpack",
    description: "A lightweight, water-resistant backpack with a padded laptop sleeve.",
    price: 59,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80",
    stock: 0,
    createdAt: new Date().toISOString(),
  },
];

function validateProduct(body) {
  const errors = [];
  if (!body.name || !String(body.name).trim()) errors.push("Product name is required.");
  if (!body.description || !String(body.description).trim()) errors.push("Description is required.");
  if (!body.category || !String(body.category).trim()) errors.push("Category is required.");
  if (!Number.isFinite(Number(body.price)) || Number(body.price) <= 0) errors.push("Price must be greater than zero.");
  if (!Number.isInteger(Number(body.stock)) || Number(body.stock) < 0) errors.push("Stock must be a whole number of zero or more.");
  return errors;
}

function productFromBody(body, existing = {}) {
  return {
    ...existing,
    name: String(body.name).trim(),
    description: String(body.description).trim(),
    price: Number(body.price),
    category: String(body.category).trim(),
    image: body.image ? String(body.image).trim() : "",
    stock: Number(body.stock),
  };
}

app.get("/api/products", (request, response) => {
  response.json(products);
});

app.get("/api/products/:id", (request, response) => {
  const product = products.find((item) => item._id === request.params.id);
  if (!product) return response.status(404).json({ message: "Product not found." });
  response.json(product);
});

app.post("/api/products", (request, response) => {
  const errors = validateProduct(request.body);
  if (errors.length) return response.status(400).json({ message: errors[0], errors });

  const product = productFromBody(request.body, {
    _id: randomUUID(),
    createdAt: new Date().toISOString(),
  });
  products.push(product);
  response.status(201).json(product);
});

app.put("/api/products/:id", (request, response) => {
  const index = products.findIndex((item) => item._id === request.params.id);
  if (index === -1) return response.status(404).json({ message: "Product not found." });

  const errors = validateProduct(request.body);
  if (errors.length) return response.status(400).json({ message: errors[0], errors });

  products[index] = productFromBody(request.body, products[index]);
  response.json(products[index]);
});

app.delete("/api/products/:id", (request, response) => {
  const index = products.findIndex((item) => item._id === request.params.id);
  if (index === -1) return response.status(404).json({ message: "Product not found." });

  const [deletedProduct] = products.splice(index, 1);
  response.json({ message: "Product deleted successfully.", product: deletedProduct });
});

app.use((request, response) => {
  response.status(404).json({ message: "API route not found." });
});

app.use((error, request, response, next) => {
  console.error(error);
  response.status(500).json({ message: "An unexpected server error occurred." });
});

app.listen(PORT, () => {
  console.log(`Product API running at http://localhost:${PORT}`);
});
