const express = require("express");
const cors = require("cors");
<<<<<<< HEAD
const mongoose = require("mongoose");

const app = express();

// middleware
=======
const connectDB = require("./config/db");

const uploadRoutes = require("./routes/upload");

const app = express();

// connect DB
connectDB();

>>>>>>> ea061ef62ca03c72d394b11d51331ba5a83b15c0
app.use(cors());
app.use(express.json());

// routes
<<<<<<< HEAD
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
=======
app.use("/upload", uploadRoutes);

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
>>>>>>> ea061ef62ca03c72d394b11d51331ba5a83b15c0
});