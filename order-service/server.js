const express = require("express");
const axios = require("axios");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
const PORT = 3003;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb+srv://kaveesh:kaveesh@cluster0.pbctn.mongodb.net/test_ms_db";

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const orderSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, required: true },
    userId: { type: Number, required: true },
    productId: { type: Number, required: true },
    user: {
      id: Number,
      name: String,
    },
    product: {
      id: Number,
      name: String,
      price: Number,
    },
  },
  { versionKey: false }
);

const Order = mongoose.model("Order", orderSchema);

app.get("/orders", async (req, res) => {
  console.log("[Order Service] GET /orders");
  const orders = await Order.find({}, { _id: 0 }).sort({ id: -1 });
  res.json(orders);
});

app.delete("/orders/:id", async (req, res) => {
  const id = Number(req.params.id);
  console.log(`[Order Service] DELETE /orders/${id}`);

  const deleted = await Order.findOneAndDelete({ id });
  if (!deleted) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json({ message: "Order deleted", id });
});

app.post("/orders", async (req, res) => {
  const { userId, productId } = req.body;
  console.log("[Order Service] POST /orders", req.body);

  if (!userId || !productId) {
    return res.status(400).json({ message: "userId and productId are required" });
  }

  try {
    console.log(`[Order Service] Calling User Service for user ${userId}`);
    const userResponse = await axios.get(`http://localhost:3001/users/${userId}`);

    console.log(`[Order Service] Calling Product Service for product ${productId}`);
    const productResponse = await axios.get(`http://localhost:3002/products/${productId}`);

    const count = await Order.countDocuments();
    const order = await Order.create({
      id: count + 1,
      userId,
      productId,
      user: userResponse.data,
      product: productResponse.data,
    });
    console.log("[Order Service] Order created successfully", order);

    return res.status(201).json({
      message: "Order created",
      order: {
        id: order.id,
        user: order.user,
        product: order.product,
      },
    });
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return res.status(404).json({ message: "User or product not found" });
    }

    console.error("[Order Service] Dependent service unavailable", error.message);
    return res.status(500).json({ message: "Dependent service unavailable" });
  }
});

app.get("/health", (req, res) => {
  res.json({ service: "order-service", status: "ok" });
});

const start = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("[Order Service] Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`[Order Service] Running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("[Order Service] Failed to start", error.message);
    process.exit(1);
  }
};

start();
