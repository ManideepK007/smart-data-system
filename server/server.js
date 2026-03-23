const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const uploadRoutes = require("./routes/upload");

const app = express();

// connect DB
connectDB();

app.use(cors());
app.use(express.json());

// routes
app.use("/upload", uploadRoutes);

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});