import fs from 'fs/promises';
import path from 'path';

/**
 * Cleanup job to remove temporary upload files after processing
 */
export const cleanupUploadsJob = async (filePath) => {
  try {
    const absolutePath = path.resolve(filePath);
    await fs.unlink(absolutePath);
    console.log(`[Job:Cleanup] Deleted temporary file: ${filePath}`);
  } catch (error) {
    console.error(`[Job:Cleanup] Failed to delete file ${filePath}:`, error);
  }
};
