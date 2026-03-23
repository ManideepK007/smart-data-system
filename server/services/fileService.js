const validateCSV = require("../utils/validator");
const FileData = require("../models/FileData");

const processFile = async (filePath, fileName) => {
  const data = await validateCSV(filePath);

  // save to DB
  await FileData.create({
    fileName: fileName,
    totalRows: data.results.length,
    errors: data.errors,
  });

  return {
    totalRows: data.results.length,
    errors: data.errors,
  };
};

module.exports = { processFile };