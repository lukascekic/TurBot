# Docker Setup Guide - TurBot

## 🚀 Brzo pokretanje

### 1. Priprema

```bash
# Kopirajte .env.example u .env
cp .env.example .env

# Dodajte vaš OpenAI API key u .env fajl
# Otvorite .env i zamenite 'your_openai_api_key_here' sa pravim ključem
```

### 2. Pokretanje aplikacije

```bash
# Zaustavite bilo koji postojeći Docker kontejner
docker compose down

# Rebuild i pokrenite aplikaciju
docker compose up --build

# ILI pokrenite u pozadini (detached mode)
docker compose up --build -d
```

### 3. Pristup aplikaciji

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API dokumentacija**: http://localhost:8000/docs

## 📦 Važne napomene

### ChromaDB baza podataka

Docker koristi postojeću ChromaDB bazu iz `./chroma_db_new` direktorijuma:
- Podaci se automatski učitavaju iz postojeće baze
- Sve promene se perzistuju na host sistemu
- Baza ostaje dostupna i nakon zaustavljanja kontejnera

### Ulazni podaci

Ako želite da učitate nove PDF dokumente:
1. Stavite PDF fajlove u `../ulazni-podaci/` direktorijum (izvan app/ foldera)
2. Pokrenite bulk load script:

```bash
# Unutar backend kontejnera
docker compose exec backend python tests/bulk_load_pdfs.py
```

## 🔧 Korisne Docker komande

```bash
# Pregled pokrenutih kontejnera
docker compose ps

# Pregled logova
docker compose logs -f

# Pregled logova samo za backend
docker compose logs -f backend

# Pregled logova samo za frontend
docker compose logs -f frontend

# Zaustavljanje aplikacije
docker compose down

# Ponovno pokretanje bez rebuild-a
docker compose up

# Rebuild samo backend-a
docker compose build backend

# Rebuild samo frontend-a
docker compose build frontend

# Pristup bash-u u backend kontejneru
docker compose exec backend /bin/bash

# Pristup sh-u u frontend kontejneru (alpine nema bash)
docker compose exec frontend /bin/sh
```

## 🐛 Troubleshooting

### Problem: "Error response from daemon: connection refused"
**Uzrok**: Docker Desktop nije pokrenut
**Rešenje**: Pokrenite Docker Desktop aplikaciju i sačekajte da se potpuno učita

### Problem: Frontend prikazuje 0 dokumenata
**Uzrok**: ChromaDB nije ispravno mountovan
**Rešenje**:
1. Proverite da `chroma_db_new` direktorijum postoji u `app/` folderu
2. Zaustavite kontejnere: `docker compose down`
3. Pokrenite ponovo: `docker compose up --build`

### Problem: "Port already in use"
**Uzrok**: Drugi proces koristi port 3000 ili 8000
**Rešenje**:
```bash
# Windows - provera portova
netstat -ano | findstr :3000
netstat -ano | findstr :8000

# Zaustavite proces ili promenite portove u docker-compose.yml
```

### Problem: npm peer dependency warning
**Uzrok**: Konflikt između date-fns verzija
**Rešenje**: Dockerfile već koristi `--legacy-peer-deps`, build bi trebalo da prođe

### Problem: Backend ne može da pristupi ChromaDB
**Uzrok**: Permissions ili path problem
**Rešenje**:
```bash
# Proverite da ChromaDB direktorijum postoji
ls -la chroma_db_new

# Ako ne postoji, kopirajte iz backend/
cp -r backend/chroma_db chroma_db_new
```

## 🔄 Ažuriranje aplikacije

Kada napravite promene u kodu:

```bash
# Za promene u Python kodu (backend)
docker compose build backend
docker compose up -d backend

# Za promene u React/Next.js kodu (frontend)
docker compose build frontend
docker compose up -d frontend

# Za promene u oba servisa
docker compose up --build
```

## 📊 Monitoring

### Health checks

Oba servisa imaju health checks koji automatski proveravaju status:
- **Backend**: Proverava `/health` endpoint svaki 30s
- **Frontend**: Proverava da li server odgovara svaki 30s

```bash
# Pregled health statusa
docker compose ps
```

### Logs

```bash
# Real-time logs sa timestamp-ovima
docker compose logs -f --timestamps

# Samo errors
docker compose logs | grep -i error
```

## 🧹 Cleanup

```bash
# Zaustavi i ukloni kontejnere
docker compose down

# Cleanup nekorišćenih Docker resursa
docker system prune -a

# PAŽNJA: Ovo NEĆE obrisati vašu ChromaDB jer je bind mount!
```

## 📝 Struktura volumes

```
app/
├── chroma_db_new/          # ChromaDB perzistentni podaci (bind mount)
├── uploads/                # Upload folder (bind mount)
├── backend/
│   └── conversation_data/  # Konverzacioni kontekst (bind mount)
└── docker-compose.yml
```

Svi podaci se čuvaju direktno na host sistemu, tako da ih možete pregledati i ručno bez ulaska u kontejner.
