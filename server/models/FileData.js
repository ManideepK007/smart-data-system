const mongoose = require("mongoose");

const FileDataSchema = new mongoose.Schema({
  fileName: String,
  totalRows: Number,
  errors: Array,
  cleanedData: Array, // ⭐ REQUIRED
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("FileData", FileDataSchema);