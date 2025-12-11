const express = require("express");
const router = express.Router();
const { getAllAudits } = require("../controllers/auditController");

router.get("/audits", getAllAudits);

module.exports = router;