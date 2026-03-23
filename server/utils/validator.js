const fs = require("fs");
const csv = require("csv-parser");

function validateCSV(filePath) {
  return new Promise((resolve, reject) => {
    let results = [];
    let errors = [];
    let seen = new Set();
    let rowNumber = 0;

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (data) => {
        rowNumber++;

        // 🔹 Normalize values (IMPORTANT)
        Object.keys(data).forEach((key) => {
          data[key] = String(data[key] || "").trim();
        });

        // 🔹 Missing values check
        Object.keys(data).forEach((key) => {
          if (data[key] === "") {
            errors.push({
              type: "Missing Value",
              column: key,
              row: rowNumber,
            });

            data[key] = "UNKNOWN";
          }
        });

        // 🔹 Email validation (STRONG)
        Object.keys(data).forEach((key) => {
          const column = key.toLowerCase();

          if (column.includes("email") || column.includes("mail")) {
            const email = data[key];

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(email)) {
              errors.push({
                type: "Invalid Email",
                column: key,
                value: email,
                row: rowNumber,
              });
            }
          }
        });

        // 🔹 Number validation (age etc.)
        Object.keys(data).forEach((key) => {
          if (key.toLowerCase().includes("age")) {
            if (isNaN(Number(data[key]))) {
              errors.push({
                type: "Invalid Number",
                column: key,
                value: data[key],
                row: rowNumber,
              });
            }
          }
        });

        // 🔹 Duplicate detection
        const rowString = JSON.stringify(data);
        if (seen.has(rowString)) {
          errors.push({
            type: "Duplicate Row",
            row: rowNumber,
          });
        } else {
          seen.add(rowString);
        }

        results.push(data);
      })
      .on("end", () => {
        resolve({
          results,
          errors,
        });
      })
      .on("error", (err) => {
        reject(err);
      });
  });
}

module.exports = validateCSV;