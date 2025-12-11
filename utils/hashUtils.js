const crypto = require("crypto");

const calculateHash = (buffer) => {
  return crypto.createHash("sha256").update(buffer).digest("hex");
};

module.exports = { calculateHash };