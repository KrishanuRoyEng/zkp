from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.routes import registry, voting, polls, health
from app.services import PollService
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    description="Backend for Aura-ZKP Multi-Poll Voting System",
    version=settings.app_version
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(health.router)
app.include_router(registry.router)
app.include_router(polls.router)
app.include_router(voting.router)
app.include_router(voting.proof_router)

@app.on_event("startup")
async def startup_event():
    """Perform startup tasks like database seeding."""
    logger.info("🚀 Creating Database Tables (if not exist)...")
    # Tables are created in PostgresStore.__init__ which is called by get_store
    # We trigger it here by accessing the store
    from app.db import get_store
    
    # Pre-seed polls if empty
    store = get_store()
    existing_polls = store.get_polls()
    
    if not existing_polls:
        logger.info("🌱 Seeding Database with CSE Questions...")
        
        # Poll 1: Preferences
        PollService.create_poll(
            question="Tabs or Spaces?",
            description="The age-old debate. Which indentation style do you prefer?",
            options=["Tabs", "Spaces", "Mixed (Chaotic Evil)"]
        )
        
        # Poll 2: Systems Programming
        PollService.create_poll(
            question="Best Systems Programming Language?",
            description="Which language will rule the future of infrastructure?",
            options=["Rust", "C++", "C", "Zig", "Go"]
        )
        
        # Poll 3: Editor War
        PollService.create_poll(
            question="Vim or Emacs?",
            description="Choose your weapon.",
            options=["Vim / Neovim", "Emacs", "VS Code", "IntelliJ"]
        )
        
        logger.info("✅ Seeding Complete!")
    else:
        logger.info("Database already seeded.")

@app.get("/")
async def root():
    return {
        "message": "Aura-ZKP Backend API",
        "status": "operational",
        "version": settings.app_version
    }
