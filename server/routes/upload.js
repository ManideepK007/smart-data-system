const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const validateCSV = require("../utils/validator");
const FileData = require("../models/FileData");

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
  console.log("Uploaded file type:", file.mimetype);

  const allowedTypes = [
    "text/csv",
    "application/vnd.ms-excel",
    "application/csv",
  ];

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
  limits: { fileSize: 20 * 1024 * 1024 }, // 2MB limit
});

// ================= UPLOAD API =================
router.post("/", upload.single("file"), async (req, res) => {
  try {
    console.log("Upload API called");

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    console.log("File received:", req.file.filename);

    const filePath = req.file.path;

    // ================= VALIDATION =================
    console.log("Starting validation...");
    const data = await validateCSV(filePath);
    console.log("Validation complete");

    // ================= SAVE TO DB =================
    const savedData = await FileData.create({
      fileName: req.file.filename,
      totalRows: data.results.length,
      errors: data.errors,
      cleanedData: data.results, // ⭐ important for download feature
    });

    console.log("Saved to DB");

    // ================= CLEANUP =================
    fs.unlink(filePath, (err) => {
      if (err) console.error("File delete error:", err);
      else console.log("Temporary file deleted");
    });

    // ================= RESPONSE =================
    res.json({
      success: true,
      message: "File processed successfully",
      data: {
        fileId: savedData._id,
        fileName: savedData.fileName,
        totalRows: savedData.totalRows,
        errorCount: savedData.errors?.length || 0,
        errors: savedData.errors,
      },
    });

  } catch (err) {
    console.error("ERROR:", err);

    // multer errors (file too large etc.)
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    res.status(500).json({
      success: false,
      message: err.message || "Something went wrong",
    });
  }
});

// ================= HISTORY API =================
router.get("/history", async (req, res) => {
  try {
    const files = await FileData.find().sort({ uploadedAt: -1 });

    res.json({
      success: true,
      count: files.length,
      data: files,
    });

  } catch (err) {
    console.error("History Error:", err);

    res.status(500).json({
      success: false,
      message: "Failed to fetch history",
    });
  }
});

module.exports = router;