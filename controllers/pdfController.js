const { PDFDocument } = require("pdf-lib");
const SignatureAudit = require("../models/SignatureAudit");
const { calculateHash } = require("../utils/hashUtils");
const { generateDocumentId } = require("../utils/pdfUtils");
const { processFields } = require("../services/pdfProcessor");

const signPdf = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    if (!req.body.signatureImage) {
      return res.status(400).json({ error: "No signature image provided" });
    }

    if (!req.body.fields) {
      return res.status(400).json({ error: "No field coordinates provided" });
    }

    const fields =
      typeof req.body.fields === "string"
        ? JSON.parse(req.body.fields)
        : req.body.fields;

    const signatureBase64 = req.body.signatureImage;
    const originalPdfBuffer = req.file.buffer;
    const originalFileName = req.file.originalname;

    // Calculate original hash
    const originalHash = calculateHash(originalPdfBuffer);

    // Load PDF document
    const pdfDoc = await PDFDocument.load(originalPdfBuffer);
    const pages = pdfDoc.getPages();

    // Process signature image
    const base64Data = signatureBase64.includes(",")
      ? signatureBase64.split(",")[1]
      : signatureBase64;
    const signatureBytes = Buffer.from(base64Data, "base64");

    let signatureImage;
    const signatureImageType = signatureBase64.includes("image/png")
      ? "png"
      : "jpg";

    if (signatureImageType === "png") {
      signatureImage = await pdfDoc.embedPng(signatureBytes);
    } else {
      signatureImage = await pdfDoc.embedJpg(signatureBytes);
    }

    const sigDimensions = signatureImage.scale(1);

    // Process all fields
    await processFields(pdfDoc, fields, signatureImage);

    // Save modified PDF
    const signedPdfBytes = await pdfDoc.save();
    const signedPdfBuffer = Buffer.from(signedPdfBytes);

    // Calculate signed hash
    const signedHash = calculateHash(signedPdfBuffer);

    // Save audit trail
    const documentId = generateDocumentId();
    const signedFileName = originalFileName.replace(".pdf", "_signed.pdf");

    const auditRecord = new SignatureAudit({
      documentId,
      originalHash,
      signedHash,
      signedAt: new Date(),
      originalFileName,
      signedFileName,
    });

    await auditRecord.save();

    res.json({
      success: true,
      documentId,
      originalHash,
      signedHash,
      signedFileName,
      signedPdfBase64: signedPdfBuffer.toString("base64"),
      auditTrail: {
        id: auditRecord._id,
        timestamp: auditRecord.signedAt,
      },
    });

  } catch (error) {
    console.error("Error processing PDF:", error);
    res.status(500).json({
      error: "Failed to process PDF",
      message: error.message,
    });
  }
};


const verifyPdf = async (req, res) => {
  try {
    const { documentId } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "No PDF file provided" });
    }

    if (!documentId) {
      return res.status(400).json({ error: "No document ID provided" });
    }

    // Calculate current hash
    const currentHash = calculateHash(req.file.buffer);

    // Retrieve audit record
    const auditRecord = await SignatureAudit.findOne({ documentId });

    if (!auditRecord) {
      return res.status(404).json({
        error: "Document not found in audit trail",
        verified: false,
      });
    }

    // Compare hashes
    const isValid = currentHash === auditRecord.signedHash;

    res.json({
      success: true,
      verified: isValid,
      documentId,
      currentHash,
      storedHash: auditRecord.signedHash,
      signedAt: auditRecord.signedAt,
      message: isValid
        ? "Document is authentic and has not been tampered with"
        : "Document has been modified after signing",
    });
  } catch (error) {
    console.error("Error verifying document:", error);
    res.status(500).json({
      error: "Failed to verify document",
      message: error.message,
    });
  }
};

module.exports = { signPdf, verifyPdf };