const mongoose = require("mongoose");

const signatureAuditSchema = new mongoose.Schema({
  documentId: { type: String, required: true },
  originalHash: { type: String, required: true },
  signedHash: { type: String, required: true },
  signedAt: { type: Date, default: Date.now },
  originalFileName: String,
  signedFileName: String,
});

const SignatureAudit = mongoose.model("SignatureAudit", signatureAuditSchema);

module.exports = SignatureAudit;
