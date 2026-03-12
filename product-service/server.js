const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = 3002;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb+srv://kaveesh:kaveesh@cluster0.pbctn.mongodb.net/test_ms_db";

app.use(cors());
app.use(express.json());

const productSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, required: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true },
  },
  { versionKey: false }
);

const Product = mongoose.model("Product", productSchema);

app.get("/products", async (req, res) => {
  console.log("[Product Service] GET /products");
  const products = await Product.find({}, { _id: 0 }).sort({ id: 1 });
  res.json(products);
});

app.get("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  console.log(`[Product Service] GET /products/${id}`);

  const product = await Product.findOne({ id }, { _id: 0 });
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.json(product);
});

app.post("/products", async (req, res) => {
  console.log("[Product Service] POST /products", req.body);
  const { name, price } = req.body;

  if (!name || price === undefined) {
    return res.status(400).json({ message: "name and price are required" });
  }

  if (Number(price) <= 0) {
    return res.status(400).json({ message: "price must be greater than 0" });
  }

  const lastProduct = await Product.findOne({}, { id: 1, _id: 0 }).sort({ id: -1 });
  const newProduct = await Product.create({
    id: lastProduct ? lastProduct.id + 1 : 1,
    name,
    price: Number(price),
  });

  res.status(201).json({ id: newProduct.id, name: newProduct.name, price: newProduct.price });
});

app.get("/health", (req, res) => {
  res.json({ service: "product-service", status: "ok" });
});

const start = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("[Product Service] Connected to MongoDB");

    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany([
        { id: 1, name: "Phone", price: 500 },
        { id: 2, name: "Laptop", price: 1200 },
      ]);
      console.log("[Product Service] Seeded default products");
    }

    app.listen(PORT, () => {
      console.log(`[Product Service] Running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("[Product Service] Failed to start", error.message);
    process.exit(1);
  }
};

start();
