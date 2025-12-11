const SignatureAudit = require("../models/SignatureAudit");

const getAllAudits = async (req, res) => {
  try {
    const audits = await SignatureAudit.find().sort({ signedAt: -1 }).limit(50);

    res.json({
      success: true,
      count: audits.length,
      audits,
    });
  } catch (error) {
    console.error("Error retrieving audits:", error);
    res.status(500).json({
      error: "Failed to retrieve audits",
      message: error.message,
    });
  }
};

module.exports = { getAllAudits };