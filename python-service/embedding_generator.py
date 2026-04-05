"""
Embedding Generator Module
Generates vector embeddings from text using sentence-transformers.
Supports text chunking and batch processing.
"""

import numpy as np
from typing import List, Dict
import re

# Lazy load the model to avoid loading on startup
_embedder = None

def preload_model():
    """Pre-load the model on startup to avoid delays during requests."""
    global _embedder
    if _embedder is None:
        try:
            from sentence_transformers import SentenceTransformer
            # Use a lightweight but effective model
            print("📥 Loading embedding model (all-MiniLM-L6-v2)...")
            print("   This may take 30-60 seconds on first run...")
            
            # Configure for lower memory usage
            import torch
            torch.set_num_threads(2)  # Limit CPU threads
            
            _embedder = SentenceTransformer('all-MiniLM-L6-v2', device='cpu')
            print("✅ Model loaded successfully!")
        except Exception as e:
            print(f"❌ Failed to load model: {e}")
            raise
    return _embedder

def get_embedder():
    """Get the pre-loaded sentence transformer model."""
    global _embedder
    if _embedder is None:
        return preload_model()
    return _embedder


def chunk_text(text: str, chunk_size: int = 500, overlap: int = 100) -> List[str]:
    """
    Split text into overlapping chunks for embedding.
    
    Args:
        text: Input text
        chunk_size: Target size of each chunk (in characters)
        overlap: Number of characters to overlap between chunks
    
    Returns:
        List of text chunks
    """
    if not text or not text.strip():
        return []
    
    # Clean text
    text = text.strip()
    
    chunks = []
    start = 0
    text_len = len(text)
    
    while start < text_len:
        # Calculate end position
        end = min(start + chunk_size, text_len)
        
        # If not at the end, try to break at a sentence or word boundary
        if end < text_len:
            # Look for sentence break
            sentence_break = text.rfind('. ', start, end)
            if sentence_break > start + chunk_size // 2:
                end = sentence_break + 1
            else:
                # Look for word break
                word_break = text.rfind(' ', start, end)
                if word_break > start:
                    end = word_break
        
        chunk = text[start:end].strip()
        if chunk and len(chunk) > 20:  # Filter out tiny chunks
            chunks.append(chunk)
        
        # Move to next chunk with overlap
        start = end - overlap
        if start >= text_len:
            break
    
    return chunks


def is_model_available():
    """Check if the embedding model is loaded and available."""
    global _embedder
    return _embedder is not None

def generate_embeddings(text: str, chunk_size: int = 500, overlap: int = 100) -> Dict[str, List]:
    """
    Generate embeddings for text chunks.
    Returns empty embeddings if model is not available (memory constraints).
    """
    if not text or not text.strip():
        return {'chunks': [], 'embeddings': []}
    
    # Check if model is available
    if not is_model_available():
        print("⚠️  Embedding model not available, skipping embeddings")
        # Return chunks without embeddings
        chunks = chunk_text(text, chunk_size, overlap)
        return {'chunks': chunks, 'embeddings': []}
    
    # Chunk the text
    chunks = chunk_text(text, chunk_size, overlap)
    
    if not chunks:
        return {'chunks': [], 'embeddings': []}
    
    try:
        # Get embeddings
        embedder = get_embedder()
        embeddings = embedder.encode(chunks, convert_to_numpy=True, show_progress_bar=False)
        
        # Convert to list format for JSON serialization
        embeddings_list = [emb.tolist() for emb in embeddings]
        
        return {
            'chunks': chunks,
            'embeddings': embeddings_list
        }
    except Exception as e:
        print(f"⚠️  Embedding generation failed: {e}")
        # Return chunks without embeddings on error
        return {'chunks': chunks, 'embeddings': []}


def generate_embedding(text: str) -> List[float]:
    """
    Generate a single embedding for a text.
    
    Args:
        text: Input text
    
    Returns:
        Embedding vector as list
    """
    if not text or not text.strip():
        return []
    
    embedder = get_embedder()
    embedding = embedder.encode(text, convert_to_numpy=True, show_progress_bar=False)
    
    return embedding.tolist()


def generate_query_embedding(query: str) -> List[float]:
    """
    Generate embedding for a search query.
    Optimized for short queries.
    """
    return generate_embedding(query)


def cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
    """
    Calculate cosine similarity between two vectors.
    """
    a = np.array(vec1)
    b = np.array(vec2)
    
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    
    if norm_a == 0 or norm_b == 0:
        return 0.0
    
    return float(np.dot(a, b) / (norm_a * norm_b))


def find_similar_chunks(query: str, chunks: List[str], chunk_embeddings: List[List[float]], top_k: int = 5) -> List[Dict]:
    """
    Find most similar chunks to a query.
    
    Returns:
        List of dicts with 'chunk', 'score', 'index'
    """
    if not chunks or not chunk_embeddings:
        return []
    
    # Generate query embedding
    query_emb = generate_embedding(query)
    
    # Calculate similarities
    similarities = []
    for i, chunk_emb in enumerate(chunk_embeddings):
        score = cosine_similarity(query_emb, chunk_emb)
        similarities.append({
            'chunk': chunks[i],
            'score': score,
            'index': i
        })
    
    # Sort by score
    similarities.sort(key=lambda x: x['score'], reverse=True)
    
    return similarities[:top_k]
