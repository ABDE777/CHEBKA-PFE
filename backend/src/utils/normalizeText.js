/**
 * Utility to standardize text for search indexing and comparison.
 * Removes accents, extra spaces, and converts to lowercase.
 */
export const normalizeText = (text) => {
  if (!text) return "";
  
  return text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/\s+/g, " "); // Collapse spaces
};

/**
 * Extracts keywords from a text (simple split for now)
 */
export const getKeywords = (text) => {
  const normalized = normalizeText(text);
  return normalized.split(" ").filter(word => word.length > 2);
};
