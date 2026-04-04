export const extractTextFromImage = async (filePath) => {
    // Placeholder for future Tesseract OCR implementation
    throw new Error('OCR not implemented yet');
};

export const isImageFile = (mimeType) => {
    const validMimes = ['image/jpeg', 'image/png', 'image/tiff'];
    return validMimes.includes(mimeType);
};

