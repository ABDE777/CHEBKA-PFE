"""
Document Processing Microservice
FastAPI-based service for extracting text from PDFs, Word docs, and images,
parsing CV content, and generating embeddings for AI-powered job matching.
"""

from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uvicorn
import os
import asyncio

from document_extractor import extract_text
from cv_parser import parse_cv_content
from embedding_generator import generate_embeddings, generate_embedding, preload_model, is_model_available

# Try to pre-load model on startup, but don't fail if memory is insufficient
try:
    print("🚀 Attempting to pre-load AI models...")
    preload_model()
    print("✅ AI models ready!")
except Exception as e:
    print(f"⚠️  Could not load AI model (memory issue?): {e}")
    print("   Document parsing will work, but embeddings will be skipped.")

app = FastAPI(
    title="CV Document Processing Service",
    description="Extract, parse, and embed CV documents for AI-powered job matching",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TextExtractionResponse(BaseModel):
    success: bool
    text: str
    file_type: str
    error: Optional[str] = None


class CVParseResponse(BaseModel):
    success: bool
    skills: List[Dict[str, Any]]
    experience: List[Dict[str, Any]]
    education: List[Dict[str, Any]]
    raw_text: str
    error: Optional[str] = None


class EmbeddingResponse(BaseModel):
    success: bool
    embeddings: List[List[float]]
    chunks: List[str]
    error: Optional[str] = None


class FullPipelineResponse(BaseModel):
    success: bool
    document_id: Optional[str] = None
    extracted_text: str
    structured_data: Dict[str, Any]
    embedding_chunks: int
    error: Optional[str] = None


@app.post("/extract", response_model=TextExtractionResponse)
async def extract_document(file: UploadFile = File(...)):
    """
    Extract raw text from PDF, DOCX, or image files.
    """
    try:
        # Read file content
        content = await file.read()
        
        # Determine file type
        filename = file.filename.lower()
        if filename.endswith('.pdf'):
            file_type = 'pdf'
        elif filename.endswith(('.docx', '.doc')):
            file_type = 'docx'
        elif filename.endswith(('.png', '.jpg', '.jpeg', '.tiff', '.bmp')):
            file_type = 'image'
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {filename}")
        
        # Extract text
        text = extract_text(content, file_type, filename)
        
        return TextExtractionResponse(
            success=True,
            text=text,
            file_type=file_type
        )
        
    except Exception as e:
        return TextExtractionResponse(
            success=False,
            text="",
            file_type="unknown",
            error=str(e)
        )


@app.post("/parse-cv", response_model=CVParseResponse)
async def parse_cv(file: UploadFile = File(...)):
    """
    Extract and parse CV content into structured data.
    Returns skills, experience, and education sections.
    """
    try:
        # Read file content
        content = await file.read()
        
        # Determine file type
        filename = file.filename.lower()
        if filename.endswith('.pdf'):
            file_type = 'pdf'
        elif filename.endswith(('.docx', '.doc')):
            file_type = 'docx'
        elif filename.endswith(('.png', '.jpg', '.jpeg', '.tiff', '.bmp')):
            file_type = 'image'
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {filename}")
        
        # Extract raw text
        raw_text = extract_text(content, file_type, filename)
        
        # Parse CV structure
        structured = parse_cv_content(raw_text)
        
        return CVParseResponse(
            success=True,
            skills=structured.get('skills', []),
            experience=structured.get('experience', []),
            education=structured.get('education', []),
            raw_text=raw_text
        )
        
    except Exception as e:
        return CVParseResponse(
            success=False,
            skills=[],
            experience=[],
            education=[],
            raw_text="",
            error=str(e)
        )


@app.post("/embeddings")
async def create_embeddings(text: str, chunk_size: int = 500, overlap: int = 100):
    """
    Generate vector embeddings from text.
    Chunks text and returns embeddings for each chunk.
    """
    try:
        embeddings_data = generate_embeddings(text, chunk_size, overlap)
        
        return EmbeddingResponse(
            success=True,
            embeddings=embeddings_data['embeddings'],
            chunks=embeddings_data['chunks']
        )
        
    except Exception as e:
        return EmbeddingResponse(
            success=False,
            embeddings=[],
            chunks=[],
            error=str(e)
        )


@app.post("/full-pipeline", response_model=FullPipelineResponse)
async def full_pipeline(
    file: UploadFile = File(...),
    document_id: Optional[str] = None
):
    """
    Complete pipeline: Extract -> Parse -> Embed
    """
    try:
        # Read file content
        content = await file.read()
        
        # Determine file type
        filename = file.filename.lower()
        if filename.endswith('.pdf'):
            file_type = 'pdf'
        elif filename.endswith(('.docx', '.doc')):
            file_type = 'docx'
        elif filename.endswith(('.png', '.jpg', '.jpeg', '.tiff', '.bmp')):
            file_type = 'image'
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {filename}")
        
        # Step 1: Extract text
        extracted_text = extract_text(content, file_type, filename)
        
        # Step 2: Parse CV structure
        structured_data = parse_cv_content(extracted_text)
        
        # Step 3: Generate embeddings
        embeddings_data = generate_embeddings(extracted_text, chunk_size=500, overlap=100)
        
        return FullPipelineResponse(
            success=True,
            document_id=document_id,
            extracted_text=extracted_text,
            structured_data=structured_data,
            embedding_chunks=len(embeddings_data['chunks'])
        )
        
    except Exception as e:
        return FullPipelineResponse(
            success=False,
            extracted_text="",
            structured_data={},
            embedding_chunks=0,
            error=str(e)
        )


@app.get("/health")
async def health_check():
    """Health check endpoint with model status"""
    return {
        "status": "healthy",
        "service": "document-processor",
        "model_loaded": is_model_available(),
        "embeddings_available": is_model_available()
    }


if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
