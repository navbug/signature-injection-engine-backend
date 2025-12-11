const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/database");
const pdfRoutes = require("./routes/pdfRoutes");
const auditRoutes = require("./routes/auditRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

dotenv.config();

app.use(cors());
app.use(express.json());

connectDB();

app.use("/api", pdfRoutes);
app.use("/api", auditRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port: ${PORT}`);
});