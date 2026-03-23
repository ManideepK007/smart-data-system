const express = require("express");
const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");
const path = require("path");
const Data = require("../models/Data");

const router = express.Router();

// ================= ENSURE UPLOADS FOLDER =================
const uploadDir = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// ================= STORAGE =================
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

// ================= FILE FILTER =================
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["text/csv", "application/vnd.ms-excel"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only CSV files are allowed"), false);
  }
};

// ================= MULTER CONFIG =================
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

console.log("🔥 dataRoutes loaded");

// ================= UPLOAD API =================
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    console.log("Upload API called");

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const results = [];
    const seen = new Set(); // basic duplicate prevention

    const stream = fs.createReadStream(req.file.path).pipe(csv());

    stream.on("data", (data) => {
      // clean + trim
      Object.keys(data).forEach((key) => {
        data[key] = String(data[key] || "").trim();
      });

      const rowString = JSON.stringify(data);

      // prevent duplicates in same file
      if (!seen.has(rowString)) {
        seen.add(rowString);

        // 🔥 IMPORTANT FIX (match model)
        results.push({ data });
      }
    });

    stream.on("end", async () => {
      if (results.length === 0) {
        return res.status(400).json({
          message: "Empty or invalid file",
        });
      }

      await Data.insertMany(results);

      // delete temp file
      fs.unlink(req.file.path, () => {});

      res.json({
        success: true,
        message: "Data uploaded successfully",
        count: results.length,
      });
    });

    // 🔥 HANDLE STREAM ERRORS
    stream.on("error", (err) => {
      console.error("CSV Parse Error:", err);
      res.status(500).json({ message: "CSV parsing failed" });
    });

  } catch (err) {
    console.error("Upload Error:", err);

    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        message:
          err.code === "LIMIT_FILE_SIZE"
            ? "File too large (max 5MB)"
            : err.message,
      });
    }

    res.status(500).json({ message: err.message || "Upload failed" });
  }
});

// ================= GET ALL DATA (WITH PAGINATION) =================
router.get("/data", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;

    const data = await Data.find()
      .sort({ uploadedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Data.countDocuments();

    res.json({
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ message: "Fetch failed" });
  }
});

// ================= FILTER DATA =================
router.get("/data/filter", async (req, res) => {
  try {
    const { key, value } = req.query;

    if (!key || !value) {
      return res.status(400).json({ message: "Missing filter params" });
    }

    const data = await Data.find({
      [`data.${key}`]: { $regex: value, $options: "i" },
    });

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Filter failed" });
  }
});

// ================= STATS API =================
router.get("/data/stats", async (req, res) => {
  try {
    const total = await Data.countDocuments();

    res.json({
      totalRecords: total,
    });
  } catch (err) {
    res.status(500).json({ message: "Stats failed" });
  }
});

// ================= DEBUG ROUTE =================
router.get("/test", (req, res) => {
  res.send("MY SERVER WORKING");
});

console.log("Data routes working");

module.exports = router;