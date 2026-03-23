const { processFile } = require("../services/fileService");
const FileData = require("../models/FileData");

// upload
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const result = await processFile(req.file.path, req.file.filename);

    res.json({
      message: "File processed successfully",
      ...result,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// history
const getAllFiles = async (req, res) => {
  try {
    const files = await FileData.find().sort({ uploadedAt: -1 });
    res.json(files);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch history" });
  }
};

module.exports = { uploadFile, getAllFiles };  // ✅ VERY IMPORTANT