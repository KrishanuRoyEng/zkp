"""
PostgreSQL data store implementation.
"""
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from sqlalchemy import create_engine, Column, String, Integer, Float, ForeignKey, Text
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from sqlalchemy.sql import func
from app.config import get_settings

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    user_id = Column(String, primary_key=True, index=True)
    public_key = Column(String, nullable=False)
    timestamp = Column(Float, default=lambda: datetime.now().timestamp())

class Poll(Base):
    __tablename__ = "polls"
    id = Column(Integer, primary_key=True, autoincrement=True)
    question = Column(Text, nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(Float, default=lambda: datetime.now().timestamp())
    
    options = relationship("Option", back_populates="poll", cascade="all, delete-orphan")
    votes = relationship("VoteRecord", back_populates="poll")

class Option(Base):
    __tablename__ = "options"
    id = Column(Integer, primary_key=True, autoincrement=True)
    poll_id = Column(Integer, ForeignKey("polls.id"), nullable=False)
    text = Column(String, nullable=False)
    
    poll = relationship("Poll", back_populates="options")

class VoteRecord(Base):
    __tablename__ = "votes"
    # Nullifier is unique PER POLL usually. So primary key is (nullifier, poll_id)
    nullifier = Column(String, primary_key=True) 
    poll_id = Column(Integer, ForeignKey("polls.id"), primary_key=True) 
    option_id = Column(Integer, ForeignKey("options.id"), nullable=False)
    timestamp = Column(Float, default=lambda: datetime.now().timestamp())
    
    poll = relationship("Poll", back_populates="votes")

class Meta(Base):
    __tablename__ = "meta"
    key = Column(String, primary_key=True)
    value = Column(String)

class PostgresStore:
    def __init__(self):
        settings = get_settings()
        self.engine = create_engine(settings.database_url)
        Base.metadata.create_all(bind=self.engine)
        self.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
        self._merkle_root: Optional[str] = None

    # Registry operations
    def register_key(self, user_id: str, public_key: str) -> bool:
        session = self.SessionLocal()
        try:
            existing = session.query(User).filter(User.user_id == user_id).first()
            if existing:
                return False
            user = User(user_id=user_id, public_key=public_key)
            session.add(user)
            session.commit()
            self._merkle_root = None
            return True
        finally:
            session.close()
    
    def get_all_keys(self) -> List[str]:
        session = self.SessionLocal()
        try:
            users = session.query(User.public_key).all()
            return [u[0] for u in users]
        finally:
            session.close()
    
    def get_key_count(self) -> int:
        session = self.SessionLocal()
        try:
            return session.query(User).count()
        finally:
            session.close()
    
    def set_merkle_root(self, root: str) -> None:
        self._merkle_root = root
        session = self.SessionLocal()
        try:
            meta = session.query(Meta).filter(Meta.key == "merkle_root").first()
            if not meta:
                meta = Meta(key="merkle_root", value=root)
                session.add(meta)
            else:
                meta.value = root
            session.commit()
        finally:
            session.close()
    
    def get_merkle_root(self) -> Optional[str]:
        if self._merkle_root: 
            return self._merkle_root
        
        session = self.SessionLocal()
        try:
            meta = session.query(Meta).filter(Meta.key == "merkle_root").first()
            return meta.value if meta else None
        finally:
            session.close()
    
    # Poll operations
    def create_poll(self, question: str, description: str, options: List[str]) -> int:
        session = self.SessionLocal()
        try:
            poll = Poll(question=question, description=description)
            session.add(poll)
            session.flush() # get ID
            
            for opt_text in options:
                opt = Option(poll_id=poll.id, text=opt_text)
                session.add(opt)
            
            session.commit()
            return poll.id
        finally:
            session.close()

    def get_polls(self) -> List[Dict]:
        session = self.SessionLocal()
        try:
            polls = session.query(Poll).all()
            # Manually constructing dict to avoid lazy loading issues outside session
            result = []
            for p in polls:
                # Get total votes for this poll
                vote_count = session.query(VoteRecord).filter(VoteRecord.poll_id == p.id).count()
                result.append({
                    "id": p.id,
                    "question": p.question,
                    "description": p.description,
                    "created_at": p.created_at,
                    "vote_count": vote_count
                })
            return result
        finally:
            session.close()

    def get_poll_details(self, poll_id: int) -> Optional[Dict]:
        session = self.SessionLocal()
        try:
            poll = session.query(Poll).filter(Poll.id == poll_id).first()
            if not poll:
                return None
            
            return {
                "id": poll.id,
                "question": poll.question,
                "description": poll.description,
                "created_at": poll.created_at,
                "options": [{"id": o.id, "text": o.text} for o in poll.options],
                "vote_count": session.query(VoteRecord).filter(VoteRecord.poll_id == poll.id).count()
            }
        finally:
            session.close()

    # Voting operations
    def has_nullifier(self, nullifier: str, poll_id: int) -> bool:
        session = self.SessionLocal()
        try:
            # Nullifier is per poll now
            return session.query(VoteRecord).filter(
                VoteRecord.nullifier == nullifier,
                VoteRecord.poll_id == poll_id
            ).first() is not None
        finally:
            session.close()
    
    def add_vote(self, nullifier: str, poll_id: int, option_id: int) -> int:
        session = self.SessionLocal()
        try:
            vote = VoteRecord(nullifier=nullifier, poll_id=poll_id, option_id=option_id)
            session.add(vote)
            session.commit()
            return session.query(VoteRecord).filter(VoteRecord.poll_id == poll_id).count()
        finally:
            session.close()
    
    def get_poll_results(self, poll_id: int) -> Dict[str, int]:
        session = self.SessionLocal()
        try:
            # Query results by option_id
            votes = session.query(VoteRecord.option_id, func.count(VoteRecord.option_id))\
                .filter(VoteRecord.poll_id == poll_id)\
                .group_by(VoteRecord.option_id).all()
            
            # Map option_id -> count
            counts = {option_id: count for option_id, count in votes}
            
            # Use option text/ID for the result
            # We want to return all options even with 0 votes
            options = session.query(Option).filter(Option.poll_id == poll_id).all()
            
            final_results = {}
            for opt in options:
                # Return keyed by Option ID or Text? 
                # Let's use Option ID for robustness, frontend maps it.
                # Actually, the previous format used VoteResult(option=int, count=int)
                # Let's return Dict[int, int] (option_id -> count)
                final_results[opt.id] = counts.get(opt.id, 0)
                
            return final_results
        finally:
            session.close()
