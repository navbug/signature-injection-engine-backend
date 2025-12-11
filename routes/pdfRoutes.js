const express = require("express");
const router = express.Router();
const upload = require("../config/multer");
const { signPdf, verifyPdf } = require("../controllers/pdfController");

// Sign PDF
router.post("/sign-pdf", upload.single("pdfFile"), signPdf);

// Verify PDF
router.post("/verify", upload.single("pdfFile"), verifyPdf);

module.exports = router;