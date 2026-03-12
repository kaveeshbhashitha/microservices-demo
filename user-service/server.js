const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = 3001;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb+srv://kaveesh:kaveesh@cluster0.pbctn.mongodb.net/test_ms_db";

app.use(cors());
app.use(express.json());

const userSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, required: true },
    name: { type: String, required: true, trim: true },
  },
  { versionKey: false }
);

const User = mongoose.model("User", userSchema);

app.get("/users", async (req, res) => {
  console.log("[User Service] GET /users");
  const users = await User.find({}, { _id: 0 }).sort({ id: 1 });
  res.json(users);
});

app.get("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  console.log(`[User Service] GET /users/${id}`);

  const user = await User.findOne({ id }, { _id: 0 });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});

app.post("/users", async (req, res) => {
  console.log("[User Service] POST /users", req.body);
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  const count = await User.countDocuments();
  const newUser = await User.create({
    id: count + 1,
    name,
  });

  res.status(201).json({ id: newUser.id, name: newUser.name });
});

app.get("/health", (req, res) => {
  res.json({ service: "user-service", status: "ok" });
});

const start = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("[User Service] Connected to MongoDB");

    const count = await User.countDocuments();
    if (count === 0) {
      await User.insertMany([
        { id: 1, name: "John" },
        { id: 2, name: "Alice" },
      ]);
      console.log("[User Service] Seeded default users");
    }

    app.listen(PORT, () => {
      console.log(`[User Service] Running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("[User Service] Failed to start", error.message);
    process.exit(1);
  }
};

start();
