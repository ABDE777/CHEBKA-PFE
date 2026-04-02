const extractTextFromImage = async (filePath) => {
    // Placeholder for future Tesseract OCR implementation
    throw new Error('OCR not implemented yet');
};

const isImageFile = (mimeType) => {
    const validMimes = ['image/jpeg', 'image/png', 'image/tiff'];
    return validMimes.includes(mimeType);
};

module.exports = { extractTextFromImage, isImageFile };
