const calculateAspectRatioFit = (imageSize, boxSize) => {
  const imageAspect = imageSize.width / imageSize.height;
  const boxAspect = boxSize.width / boxSize.height;

  let drawWidth, drawHeight, offsetX, offsetY;

  if (imageAspect > boxAspect) {
    // Here image is relatively wider - fit to width
    drawWidth = boxSize.width;
    drawHeight = boxSize.width / imageAspect;
    offsetX = 0;
    offsetY = (boxSize.height - drawHeight) / 2;
  } else {
    // Here image is relatively taller - fit to height
    drawHeight = boxSize.height;
    drawWidth = boxSize.height * imageAspect;
    offsetX = (boxSize.width - drawWidth) / 2;
    offsetY = 0;
  }

  return {
    width: drawWidth,
    height: drawHeight,
    offsetX,
    offsetY,
  };
};

const generateDocumentId = () => {
  return `doc_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
};

module.exports = {
  calculateAspectRatioFit,
  generateDocumentId,
};