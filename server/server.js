const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// routes
const dataRoutes = require("./routes/dataRoutes");
app.use("/api", dataRoutes);

// test route (VERY IMPORTANT)
app.get("/check", (req, res) => {
  res.send("SERVER WORKING");
});

// DB
mongoose.connect("mongodb://127.0.0.1:27017/mis-dashboard")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error(err));

// start server
const PORT = 5002; // ✅ ALWAYS UNIQUE PORT
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});