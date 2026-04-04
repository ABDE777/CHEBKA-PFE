/**
 * Chunks a large text into smaller overlapping segments for efficient vector search (RAG)
 * @param {string} text 
 * @param {number} size - Characters per chunk
 * @param {number} overlap - Overlap size
 */
export const chunkText = (text, size = 1000, overlap = 200) => {
  if (!text) return [];
  
  const chunks = [];
  let start = 0;
  
  while (start < text.length) {
    const end = Math.min(start + size, text.length);
    chunks.push(text.substring(start, end));
    if (end === text.length) break;
    start = end - overlap;
  }
  
  return chunks;
};
