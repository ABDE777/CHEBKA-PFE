# CV Document Processing Service

Python-based FastAPI microservice for extracting, parsing, and embedding CV documents.

## Features

- **Text Extraction**: PDF, DOCX, and Image (OCR) support
- **CV Parsing**: Automatically extracts skills, experience, and education
- **Embeddings**: Generate vector embeddings using sentence-transformers
- **Full Pipeline**: Extract → Parse → Embed in one call

## Setup

1. **Install Python 3.10+**

2. **Create virtual environment**:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**:
```bash
pip install -r requirements.txt
```

4. **Install Tesseract OCR** (required for image processing):
   - Windows: Download from https://github.com/UB-Mannheim/tesseract/wiki
   - Add tesseract to PATH

5. **Run the service**:
```bash
python main.py
```

The service will start on port 8000.

## API Endpoints

### POST /extract
Extract raw text from a document.
```bash
curl -X POST -F "file=@resume.pdf" http://localhost:8000/extract
```

### POST /parse-cv
Parse CV into structured data (skills, experience, education).
```bash
curl -X POST -F "file=@resume.pdf" http://localhost:8000/parse-cv
```

### POST /embeddings
Generate embeddings from text.
```bash
curl -X POST "http://localhost:8000/embeddings?text=your%20text%20here"
```

### POST /full-pipeline
Complete pipeline: Extract → Parse → Embed.
```bash
curl -X POST -F "file=@resume.pdf" -F "document_id=123" http://localhost:8000/full-pipeline
```

## Response Examples

### Parse CV Response:
```json
{
  "success": true,
  "skills": [
    {"name": "Python", "category": "technical", "confidence": 0.9},
    {"name": "Machine Learning", "category": "technical", "confidence": 0.9},
    {"name": "Communication", "category": "soft", "confidence": 0.8}
  ],
  "experience": [
    {
      "title": "Senior Software Engineer",
      "company": "Tech Corp",
      "location": "New York",
      "start_date": "2020",
      "end_date": null,
      "is_current": true,
      "description": "Developed ML models..."
    }
  ],
  "education": [
    {
      "degree": "Master of Science",
      "institution": "MIT",
      "field_of_study": "Computer Science",
      "start_year": 2018,
      "end_year": 2020
    }
  ],
  "raw_text": "..."
}
```

## Environment Variables

- `PORT`: Service port (default: 8000)
- `PYTHON_SERVICE_URL`: URL for Node.js backend to connect

## Docker (Optional)

```bash
docker build -t cv-processor .
docker run -p 8000:8000 cv-processor
```
