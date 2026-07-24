const express = require("express");
const Product = require("../models/Product");
const protect = require("../middleware/auth");

const router = express.Router();

router.use(protect);

function validateProduct(body) {
  const errors = [];

  if (!body.name || !String(body.name).trim()) errors.push("Product name is required.");
  if (!body.description || !String(body.description).trim()) errors.push("Description is required.");
  if (!body.category || !String(body.category).trim()) errors.push("Category is required.");
  if (!Number.isFinite(Number(body.price)) || Number(body.price) <= 0) errors.push("Price must be greater than zero.");
  if (!Number.isInteger(Number(body.stock)) || Number(body.stock) < 0) errors.push("Stock must be a whole number of zero or more.");

  return errors;
}

function buildProductPayload(body, existing = {}) {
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

router.get("/", async (request, response) => {
  try {
    const products = await Product.find({ user: request.user._id }).sort({ createdAt: -1 });
    response.json(products);
  } catch (error) {
    response.status(500).json({ message: "Unable to load products." });
  }
});

router.get("/:id", async (request, response) => {
  try {
    const product = await Product.findById(request.params.id);

    if (!product) {
      return response.status(404).json({ message: "Product not found." });
    }

    if (product.user.toString() !== request.user._id.toString()) {
      return response.status(403).json({ message: "You are not allowed to view this product." });
    }

    response.json(product);
  } catch (error) {
    response.status(500).json({ message: "Unable to load product." });
  }
});

router.post("/", async (request, response) => {
  try {
    const errors = validateProduct(request.body);
    if (errors.length) return response.status(400).json({ message: errors[0], errors });

    const product = await Product.create({
      ...buildProductPayload(request.body),
      user: request.user._id,
    });

    response.status(201).json(product);
  } catch (error) {
    response.status(500).json({ message: "Unable to create product." });
  }
});

router.put("/:id", async (request, response) => {
  try {
    const errors = validateProduct(request.body);
    if (errors.length) return response.status(400).json({ message: errors[0], errors });

    const product = await Product.findById(request.params.id);
    if (!product) {
      return response.status(404).json({ message: "Product not found." });
    }

    if (product.user.toString() !== request.user._id.toString()) {
      return response.status(403).json({ message: "You are not allowed to update this product." });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      request.params.id,
      buildProductPayload(request.body, product.toObject()),
      { new: true, runValidators: true },
    );

    response.json(updatedProduct);
  } catch (error) {
    response.status(500).json({ message: "Unable to update product." });
  }
});

router.delete("/:id", async (request, response) => {
  try {
    const product = await Product.findById(request.params.id);
    if (!product) {
      return response.status(404).json({ message: "Product not found." });
    }

    if (product.user.toString() !== request.user._id.toString()) {
      return response.status(403).json({ message: "You are not allowed to delete this product." });
    }

    await Product.findByIdAndDelete(request.params.id);
    response.json({ message: "Product deleted successfully.", product });
  } catch (error) {
    response.status(500).json({ message: "Unable to delete product." });
  }
});

module.exports = router;
