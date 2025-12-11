const { PDFDocument, rgb } = require("pdf-lib");
const { calculateAspectRatioFit } = require("../utils/pdfUtils");

const processFields = async (pdfDoc, fields, signatureImage) => {
  const firstPage = pdfDoc.getPages()[0];

  for (const field of fields) {
    const coords = field.pdfCoordinates;

    switch (field.type) {
      case "signature":
        await processSignatureField(
          pdfDoc,
          firstPage,
          field,
          coords,
          signatureImage
        );
        break;

      case "text":
        processTextField(firstPage, field, coords);
        break;

      case "date":
        processDateField(firstPage, field, coords);
        break;

      case "image":
        await processImageField(pdfDoc, firstPage, field, coords);
        break;

      case "radio":
        processRadioField(firstPage, field, coords);
        break;

      default:
        null;
    }
  }
};

const processSignatureField = async (
  pdfDoc,
  page,
  field,
  coords,
  defaultSignature
) => {
  let currentSignatureImage = defaultSignature;

  // Use field-specific signature if available
  if (field.signatureData) {
    try {
      const fieldSigBase64 = field.signatureData.includes(",")
        ? field.signatureData.split(",")[1]
        : field.signatureData;
      const fieldSigBytes = Buffer.from(fieldSigBase64, "base64");

      if (field.signatureData.includes("image/png")) {
        currentSignatureImage = await pdfDoc.embedPng(fieldSigBytes);
      } else {
        currentSignatureImage = await pdfDoc.embedJpg(fieldSigBytes);
      }
    } catch (err) {
      console.log(`Error: ${err.message}`);
    }
  }

  const currentSigDimensions = currentSignatureImage.scale(1);
  const sigFit = calculateAspectRatioFit(
    {
      width: currentSigDimensions.width,
      height: currentSigDimensions.height,
    },
    { width: coords.width, height: coords.height }
  );

  page.drawImage(currentSignatureImage, {
    x: coords.x + sigFit.offsetX,
    y: coords.y + sigFit.offsetY,
    width: sigFit.width,
    height: sigFit.height,
  });
};

const processTextField = (page, field, coords) => {
  if (field.value && field.value.trim()) {
    page.drawText(field.value, {
      x: coords.x + 5,
      y: coords.y + coords.height / 2 - 5,
      size: 10,
      color: rgb(0, 0, 0),
    });
  }
};

const processDateField = (page, field, coords) => {
  if (field.value) {
    page.drawText(field.value, {
      x: coords.x + 5,
      y: coords.y + coords.height / 2 - 5,
      size: 10,
      color: rgb(0, 0, 0),
    });
  }
};

const processImageField = async (pdfDoc, page, field, coords) => {
  if (field.imageData) {
    try {
      const imageBase64 = field.imageData.includes(",")
        ? field.imageData.split(",")[1]
        : field.imageData;
      const imageBytes = Buffer.from(imageBase64, "base64");

      let uploadedImage;
      if (field.imageData.includes("image/png")) {
        uploadedImage = await pdfDoc.embedPng(imageBytes);
      } else if (
        field.imageData.includes("image/jpg") ||
        field.imageData.includes("image/jpeg")
      ) {
        uploadedImage = await pdfDoc.embedJpg(imageBytes);
      } else {
        uploadedImage = await pdfDoc.embedJpg(imageBytes);
      }

      const imgDimensions = uploadedImage.scale(1);
      const imgFit = calculateAspectRatioFit(
        { width: imgDimensions.width, height: imgDimensions.height },
        { width: coords.width, height: coords.height }
      );

      page.drawImage(uploadedImage, {
        x: coords.x + imgFit.offsetX,
        y: coords.y + imgFit.offsetY,
        width: imgFit.width,
        height: imgFit.height,
      });
    } catch (err) {
      console.error(`Failed to draw image: ${err.message}`);
    }
  }
};

const processRadioField = (page, field, coords) => {
  const radius = Math.min(coords.width, coords.height) / 2;
  const centerX = coords.x + coords.width / 2;
  const centerY = coords.y + coords.height / 2;

  page.drawCircle({
    x: centerX,
    y: centerY,
    size: radius,
    borderColor: rgb(0.8, 0.4, 0.6),
    borderWidth: 2,
  });

  if (field.value === "checked") {
    page.drawCircle({
      x: centerX,
      y: centerY,
      size: radius * 0.6,
      color: rgb(0.8, 0.4, 0.6),
    });
  }
};

module.exports = { processFields };
