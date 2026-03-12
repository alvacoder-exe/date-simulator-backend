// server.js

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://localhost:27017/perdido-en-el-bosque");

const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  username: String,
  password: String,
});

// hash password before saving
userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
});

const User = mongoose.model("User", userSchema);

app.post("/users", async (req, res) => {
  const newUser = new User(req.body);
  await newUser.save();
  // omit password from response
  const { password, ...userData } = newUser.toObject();
  res.json(userData);
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const existing = await User.findOne({ username });
  if (!existing) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const valid = await bcrypt.compare(password, existing.password);
  if (!valid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  // success - return user data without password
  const { password: pw, ...userData } = existing.toObject();
  res.json(userData);
});

app.listen(5000, () => {
  console.log("Server running");
});