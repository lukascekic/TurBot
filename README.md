# TurBot - AI Agent for Tourism Agencies

TurBot is a chatbot for tourism agencies. I built it solo in 24 hours at RBT Hackathon 2025, where it won 2nd place. It searches and recommends travel packages from PDF catalogs, in Serbian, using retrieval-augmented generation (RAG).

## Quick Start

### Docker Setup (Recommended)

The fastest way to run TurBot:

```bash
# 1. Copy .env.example to .env and add your API key
cp .env.example .env
# Open .env and add your OpenAI API key

# 2. Start the application with Docker Compose
docker compose up --build

# Application will be available at:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:8000
# - API Documentation: http://localhost:8000/docs
```

**Detailed Docker Guide**: See [DOCKER_SETUP.md](DOCKER_SETUP.md) for complete instructions, troubleshooting, and advanced options.

**Requirements**: Docker and Docker Compose installed on your system.

### Manual Setup (Without Docker)

#### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Add OpenAI API key to .env file
echo "OPENAI_API_KEY=your_api_key_here" > .env

# Start the server
python main.py
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Bulk Load Documents
```bash
cd backend/tests
python bulk_load_pdfs.py
```
**Note**: The script looks for PDF documents in the `ulazni-podaci/` folder at the project root. That folder is not part of this repository. Create it and put the PDF catalogs there.

### Performance Testing
```bash
cd backend
python test_token_consumption.py
```
**Functionality**:
- Sends 20 test queries and records the response time of each
- Estimates token use from text length (4 characters per token, plus 900 tokens for the system prompt) and the cost that follows from it. It does not read real token counts from the API
- Writes the results to a JSON file

## Application Overview

**TurBot** is an AI agent with dual interface:
- **Client Interface** (`/`) - Chat for end users
- **Agent Interface** (`/agent`) - Dashboard for agency staff

The system processes PDF documents of tourism packages and enables advanced search using natural language in Serbian.

## Project Structure

```
TurBot/
├── backend/
│   ├── main.py              # FastAPI server
│   ├── routers/
│   │   ├── documents.py     # Document management endpoints
│   │   └── sessions.py      # Chat sessions endpoints
│   ├── services/
│   │   ├── pdf_processor.py           # PDF processing
│   │   ├── vector_service.py          # ChromaDB vector operations
│   │   ├── metadata_enhancement_service.py  # AI metadata extraction
│   │   ├── self_querying_service.py   # Natural language to filters
│   │   ├── query_expansion_service.py # Serbian query expansion
│   │   └── response_generator.py      # LLM response generation
│   └── models/
│       ├── document.py      # Data models
│       └── conversation.py  # Chat models
└── frontend/
    ├── app/
    │   ├── page.tsx         # Consumer interface
    │   └── agent/           # Professional interface
    ├── components/
    │   └── ChatBubble.tsx   # Shared chat component
    └── lib/
        └── api.ts           # API client
```

## Technology Stack

### Backend
- **FastAPI** - Python web framework
- **ChromaDB** - Vector database with local persistence
- **OpenAI GPT-4o-mini** - LLM for cost-effective performance
- **OpenAI text-embedding-3-small** - Text embeddings
- **pdfplumber** - PDF text extraction

### Frontend
- **Next.js + TypeScript** - React framework
- **TailwindCSS + Radix UI** - Styling and components
- **Real-time streaming** - Server-sent events

### DevOps
- **Docker & Docker Compose** - Containerization and orchestration
- **Multi-stage builds** - Optimized Docker images
- **Health checks** - Service readiness monitoring
- **Persistent volumes** - ChromaDB and upload data retention

## Enhanced RAG Techniques

### 1. AI-Enhanced Metadata Extraction
- **GPT-4o-mini** for creating structured metadata from PDFs
- **Confidence scoring** for extracted data quality
- **Comprehensive schema**: destination, category, price, transport, seasonality

### 2. Self-Querying
- **Natural language parsing** to structured filters
- **Serbian language optimization** for tourism content
- **Multi-filter extraction** from one query

### 3. Query Expansion
- **Semantic expansion** of synonyms and regional terms
- **Tourism vocabulary** optimization for Serbian language
- **Morphological variants** handling

### 4. Weighted Filtering & Post-Processing
- **Destination filter**: if the query names a destination, the first search keeps only packages for that destination. If that search returns nothing, the chat endpoint searches again without filters (`backend/main.py`), so packages for other destinations can appear
- **Weighted penalties** for the other filters when they do not match. Base weights: price 0.9, travel dates 0.8, duration 0.6, category 0.5, family friendly 0.3, transport 0.2 (`_calculate_weighted_score` in `backend/services/vector_service.py`). Near matches get a smaller penalty (`_get_filter_penalty`)
- **Priority order**: destination > price > travel dates > duration > category > family friendly > transport

### 5. Conversational Memory
- **Session-based context** retention
- **Entity extraction** and tracking through conversation
- **Multi-turn dialog** support with context

### 6. Response Generation
- **Source attribution** - data transparency
- **Anti-hallucination** prompting
- **Structured responses** with suggested follow-ups

## Test Results

- **Response time**: 10.2 seconds on average (6.4 to 12.7) in one recorded run of 20 queries (`backend/tests/token_consumption_results_20250622_095351.json`)
- **Accuracy**: not measured
- **Cost**: about 0.24 USD per 1000 queries in the same run. This is an estimate from text length, not from real token counts
- **Database**: 112 document chunks, 34 PDF documents
- **Language**: Serbian

## API Endpoints

- **Health Check**: `GET /health`
- **Document Upload**: `POST /documents/upload`
- **Enhanced Search**: `POST /documents/search`
- **Streaming Chat**: `POST /chat/stream`
- **Statistics**: `GET /documents/stats`

## Docker Commands

```bash
# Start the application
docker compose up --build

# Start in detached mode (background)
docker compose up -d

# Stop the application
docker compose down

# Stop and remove named volumes (the database in ./chroma_db_new is a bind mount and is kept)
docker compose down -v

# View logs
docker compose logs -f

# View logs for backend only
docker compose logs -f backend

# Rebuild without cache
docker compose build --no-cache
```

## Troubleshooting

### Frontend cannot access backend
**Solution**: Check that both containers are running with `docker compose ps`

### ChromaDB data not persisting between restarts
**Solution**: The database is stored in `./chroma_db_new` on the host (see `docker-compose.yml`). Check that this folder exists and is mounted

### Build error for Python packages
**Solution**: Run rebuild without cache: `docker compose build --no-cache backend`

### Port already in use
**Solution**: Stop existing processes on ports 3000 and 8000, or change ports in docker-compose.yml

---

*Developed for RBT Hackathon 2025*
