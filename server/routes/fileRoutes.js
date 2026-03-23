const express = require("express");
const multer = require("multer");
const { uploadFile, getAllFiles } = require("../controllers/fileController");

const router = express.Router();

// storage
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// routes
router.post("/", upload.single("file"), uploadFile);
router.get("/history", getAllFiles);  // ✅ THIS LINE MUST USE FUNCTION

module.exports = router;