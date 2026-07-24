require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

app.get("/api/health", (request, response) => {
  response.json({ status: "ok" });
});

app.use((request, response) => {
  response.status(404).json({ message: "API route not found." });
});

app.use((error, request, response, next) => {
  console.error(error);
  response.status(500).json({ message: "An unexpected server error occurred." });
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/product-manager", {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("MongoDB connected successfully.");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }

  app.listen(PORT, () => {
    console.log(`Product API running at http://localhost:${PORT}`);
  });
}

startServer();
