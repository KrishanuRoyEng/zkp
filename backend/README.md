# Aura-ZKP Backend

Production-grade FastAPI server for Zero-Knowledge Proof voting coordination.

## Architecture

```
backend/
├── app/
│   ├── __init__.py       # Package init
│   ├── main.py           # FastAPI app factory
│   ├── config.py         # Settings (env vars)
│   ├── routes/           # API endpoints
│   │   ├── health.py     # Health checks
│   │   ├── registry.py   # Public key management
│   │   └── voting.py     # Vote submission & results
│   ├── models/           # Pydantic schemas
│   │   └── schemas.py    # Request/response models
│   ├── services/         # Business logic
│   │   └── core.py       # Registry, Voting, Proof services
│   └── db/               # Data layer
│       └── store.py      # In-memory store (swap for DB)
├── main.py               # Legacy entry point (optional)
└── requirements.txt
```

---

## Why This Structure?

| Layer | Purpose | Benefit |
|-------|---------|---------|
| **routes/** | HTTP handlers | Thin controllers, easy to test |
| **models/** | Data validation | Type safety, auto-docs |
| **services/** | Business logic | Reusable, testable |
| **db/** | Data persistence | Swappable backends |
| **config.py** | Settings | 12-factor app compliance |

---

## Running

```bash
# Install dependencies
pip install -r requirements.txt

# Development (from backend/)
python -m uvicorn app.main:app --reload --port 8000

# Or use the app directly
python -m app.main
```

---

## Configuration

Settings via environment variables or `.env` file:

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_NAME` | Aura-ZKP | Application name |
| `DEBUG` | true | Enable debug mode |
| `PORT` | 8000 | Server port |
| `CORS_ORIGINS` | ["http://localhost:3000"] | Allowed origins |
| `DATABASE_URL` | sqlite:///./aura_zkp.db | Database connection |

---

## API Endpoints

### Health
- `GET /` - API info
- `GET /health` - Health check

### Registry
- `POST /registry/register` - Register public key
- `GET /registry/keys` - List all keys
- `GET /registry/merkle-root` - Get Merkle root

### Voting
- `POST /vote/submit` - Submit vote with proof
- `GET /vote/results` - Get aggregated results
- `POST /proof/generate` - Request proof generation

---

## Extending for Production

### Database
Replace `app/db/store.py` with:
```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Add SQLAlchemy models and session management
```

### Proof Verification
In `app/services/core.py`:
```python
from snarkjs import groth16

def verify_proof(proof, public_signals):
    return groth16.verify(verification_key, public_signals, proof)
```

### Authentication
Add dependency injection:
```python
from fastapi import Depends
from app.auth import get_current_user

@router.post("/vote/submit")
async def submit_vote(vote: VoteSubmission, user = Depends(get_current_user)):
    ...
```
