"""
Document Extractor Module
Handles text extraction from PDF, DOCX, and image files.
"""

import io
import re
from typing import Optional

# PDF libraries
try:
    import pdfplumber
    HAS_PDFPLUMBER = True
except ImportError:
    HAS_PDFPLUMBER = False

try:
    import PyPDF2
    HAS_PYPDF2 = True
except ImportError:
    HAS_PYPDF2 = False

# Word documents
try:
    from docx import Document
    HAS_DOCX = True
except ImportError:
    HAS_DOCX = False

# OCR for images
try:
    from PIL import Image
    import pytesseract
    HAS_TESSERACT = True
except ImportError:
    HAS_TESSERACT = False

try:
    from pdf2image import convert_from_bytes
    HAS_PDF2IMAGE = True
except ImportError:
    HAS_PDF2IMAGE = False


def extract_text(content: bytes, file_type: str, filename: str = "") -> str:
    """
    Extract text from document content.
    
    Args:
        content: Raw file bytes
        file_type: 'pdf', 'docx', or 'image'
        filename: Original filename for context
    
    Returns:
        Extracted text as string
    """
    if file_type == 'pdf':
        return extract_from_pdf(content)
    elif file_type == 'docx':
        return extract_from_docx(content)
    elif file_type == 'image':
        return extract_from_image(content)
    else:
        raise ValueError(f"Unsupported file type: {file_type}")


def extract_from_pdf(content: bytes) -> str:
    """Extract text from PDF using pdfplumber (best) or PyPDF2 (fallback)."""
    text = ""
    
    # Try pdfplumber first (best quality)
    if HAS_PDFPLUMBER:
        try:
            with pdfplumber.open(io.BytesIO(content)) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n\n"
            if text.strip():
                return clean_text(text)
        except Exception as e:
            print(f"pdfplumber failed: {e}")
    
    # Fallback to PyPDF2
    if HAS_PYPDF2:
        try:
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
            for page in pdf_reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n\n"
            if text.strip():
                return clean_text(text)
        except Exception as e:
            print(f"PyPDF2 failed: {e}")
    
    # Last resort: OCR the PDF pages
    if HAS_PDF2IMAGE and HAS_TESSERACT:
        try:
            images = convert_from_bytes(content)
            for image in images:
                text += pytesseract.image_to_string(image) + "\n\n"
            if text.strip():
                return clean_text(text)
        except Exception as e:
            print(f"PDF OCR failed: {e}")
    
    return clean_text(text) if text else ""


def extract_from_docx(content: bytes) -> str:
    """Extract text from Word document."""
    if not HAS_DOCX:
        raise ImportError("python-docx not installed")
    
    try:
        doc = Document(io.BytesIO(content))
        text_parts = []
        
        # Extract from paragraphs
        for para in doc.paragraphs:
            if para.text.strip():
                text_parts.append(para.text)
        
        # Extract from tables (often contain skills/experience)
        for table in doc.tables:
            for row in table.rows:
                row_text = []
                for cell in row.cells:
                    if cell.text.strip():
                        row_text.append(cell.text.strip())
                if row_text:
                    text_parts.append(" | ".join(row_text))
        
        return clean_text("\n".join(text_parts))
        
    except Exception as e:
        raise ValueError(f"Failed to extract DOCX: {e}")


def extract_from_image(content: bytes) -> str:
    """Extract text from image using OCR."""
    if not HAS_TESSERACT:
        raise ImportError("pytesseract not installed")
    
    try:
        image = Image.open(io.BytesIO(content))
        
        # Improve OCR quality
        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Extract text
        text = pytesseract.image_to_string(image, lang='eng+fra')
        
        return clean_text(text)
        
    except Exception as e:
        raise ValueError(f"Failed to extract image: {e}")


def clean_text(text: str) -> str:
    """Clean and normalize extracted text."""
    if not text:
        return ""
    
    # Remove excessive whitespace
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r' +', ' ', text)
    
    # Remove special characters but keep basic punctuation
    text = re.sub(r'[^\w\s.,;:!?@#%&*()\-\'\"\/\\]', ' ', text)
    
    # Strip lines
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    
    return '\n'.join(lines)
