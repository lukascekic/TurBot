# TurBot - AI Agent for Tourism Agencies

TurBot is an advanced generative AI agent developed for RBT Hackathon 2025, serving as a digital assistant for tourism agencies. It enables precise search and recommendations for tourism packages in Serbian language using an Enhanced RAG architecture.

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
cd app/backend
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
cd app/frontend
npm install
npm run dev
```

### Bulk Load Documents
```bash
cd app/backend/tests
python bulk_load_pdfs.py
```
**Note**: The script automatically searches for PDF documents in the `ulazni-podaci/` folder at the project root.

### Performance Testing
```bash
cd app/backend
python test_token_consumption.py
```
**Functionality**:
- Tests cost efficiency of the system (target < 0.5 EUR per 1000 queries)
- Measures token consumption for different query types
- Generates detailed performance reports

## Application Overview

**TurBot** is an AI agent with dual interface:
- **Client Interface** (`/client`) - Consumer-friendly chat for end users
- **Agent Interface** (`/agent`) - Professional dashboard for tourism agents

The system processes PDF documents of tourism packages and enables advanced search using natural language in Serbian.

## Project Structure

```
app/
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
    │   ├── client/          # Consumer interface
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
- **Multi-filter extraction** (up to 5 filters per query)

### 3. Query Expansion
- **Semantic expansion** of synonyms and regional terms
- **Tourism vocabulary** optimization for Serbian language
- **Morphological variants** handling

### 4. Weighted Filtering & Post-Processing
- **Primary ChromaDB filter**: location (mandatory if present)
- **Post-processing penalties**: seasonality (30%), price (20%), duration (variable)
- **Priority hierarchy**: location > season > price > duration > category

### 5. Conversational Memory
- **Session-based context** retention
- **Entity extraction** and tracking through conversation
- **Multi-turn dialog** support with context

### 6. Response Generation
- **Source attribution** - data transparency
- **Anti-hallucination** prompting
- **Structured responses** with suggested follow-ups

## Performance Metrics

- **Response Time**: < 3 seconds
- **Accuracy**: 90%+ for tourism queries
- **Cost Efficiency**: < 0.4 EUR per 1000 queries
- **Database**: 112 document chunks, 34 PDF documents
- **Languages**: Serbian (primary), basic English support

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

# Stop and remove volumes (deletes database)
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
**Solution**: Verify volumes are created with `docker volume ls`

### Build error for Python packages
**Solution**: Run rebuild without cache: `docker compose build --no-cache backend`

### Port already in use
**Solution**: Stop existing processes on ports 3000 and 8000, or change ports in docker-compose.yml

---

*Developed for RBT Hackathon 2025 | Enhanced RAG Architecture*
