import os
from typing import List, Dict, Optional

# IMPORTANT: Import telemetry suppression FIRST
import suppress_telemetry

import chromadb
from chromadb.config import Settings
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize ChromaDB client
CHROMA_PERSIST_DIR = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")

# Disable telemetry to avoid compatibility issues
client = chromadb.PersistentClient(
    path=CHROMA_PERSIST_DIR,
    settings=Settings(
        anonymized_telemetry=False,
        allow_reset=True,
        is_persistent=True
    )
)

# Collection name for candidates
COLLECTION_NAME = "candidates"

# Global collection instance
collection = None

def get_or_create_collection():
    """Get or create the candidates collection"""
    try:
        collection = client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"description": "Candidate profiles for semantic matching"}
        )
        return collection
    except Exception as e:
        print(f"Error getting/creating collection: {e}")
        raise

def collection_exists() -> bool:
    """Check if collection exists and has data"""
    try:
        collection = get_or_create_collection()
        return collection.count() > 0
    except:
        return False

def get_collection_count() -> int:
    """Get the number of candidates in the collection"""
    try:
        collection = get_or_create_collection()
        return collection.count()
    except:
        return 0

def store_candidate_embeddings(
    candidate_id: str,
    embedding: List[float],
    metadata: Dict
) -> None:
    """
    Store candidate embedding and metadata in ChromaDB.
    
    Args:
        candidate_id: Unique identifier for the candidate
        embedding: Vector embedding of the candidate profile
        metadata: Dictionary containing candidate information
    """
    try:
        collection = get_or_create_collection()
        
        # Create a document text for storage (ChromaDB requires documents)
        document = f"{metadata.get('name', '')} - {', '.join(metadata.get('skills', []))}"
        
        # Prepare metadata (ChromaDB doesn't support nested structures, so flatten)
        flat_metadata = {
            "name": metadata.get("name", ""),
            "experience": metadata.get("experience", ""),
            "education": metadata.get("education", ""),
            "skills": ", ".join(metadata.get("skills", [])),
            "projects": "; ".join(metadata.get("projects", []))
        }
        
        collection.add(
            ids=[candidate_id],
            embeddings=[embedding],
            documents=[document],
            metadatas=[flat_metadata]
        )
        
    except Exception as e:
        print(f"Error storing candidate embedding: {e}")
        raise

def query_similar_candidates(
    job_embedding: List[float],
    top_k: int = 10
) -> List[Dict]:
    """
    Query similar candidates based on job embedding.
    
    Args:
        job_embedding: Vector embedding of the job description
        top_k: Number of top candidates to return
        
    Returns:
        List of candidate dictionaries with similarity scores
    """
    try:
        collection = get_or_create_collection()
        
        results = collection.query(
            query_embeddings=[job_embedding],
            n_results=top_k
        )
        
        # Parse results into candidate dictionaries
        candidates = []
        if results and results['ids'] and len(results['ids']) > 0:
            for i in range(len(results['ids'][0])):
                candidate_id = results['ids'][0][i]
                metadata = results['metadatas'][0][i]
                distance = results['distances'][0][i] if 'distances' in results else 0
                
                # Convert distance to similarity score (lower distance = higher similarity)
                # ChromaDB uses L2 distance, convert to similarity (0-1 range)
                similarity_score = 1 / (1 + distance)
                
                candidate = {
                    "id": candidate_id,
                    "name": metadata.get("name", ""),
                    "skills": metadata.get("skills", "").split(", ") if metadata.get("skills") else [],
                    "experience": metadata.get("experience", ""),
                    "education": metadata.get("education", ""),
                    "projects": metadata.get("projects", "").split("; ") if metadata.get("projects") else [],
                    "similarity_score": similarity_score
                }
                candidates.append(candidate)
        
        return candidates
        
    except Exception as e:
        print(f"Error querying similar candidates: {e}")
        raise

def get_candidate_by_id(candidate_id: str) -> Optional[Dict]:
    """
    Retrieve a specific candidate by ID.
    
    Args:
        candidate_id: Unique identifier for the candidate
        
    Returns:
        Candidate dictionary or None if not found
    """
    try:
        collection = get_or_create_collection()
        
        results = collection.get(
            ids=[candidate_id],
            include=["metadatas"]
        )
        
        if results and results['ids'] and len(results['ids']) > 0:
            metadata = results['metadatas'][0]
            return {
                "id": candidate_id,
                "name": metadata.get("name", ""),
                "skills": metadata.get("skills", "").split(", ") if metadata.get("skills") else [],
                "experience": metadata.get("experience", ""),
                "education": metadata.get("education", ""),
                "projects": metadata.get("projects", "").split("; ") if metadata.get("projects") else []
            }
        
        return None
        
    except Exception as e:
        print(f"Error getting candidate by ID: {e}")
        return None

def get_all_candidates() -> List[Dict]:
    """
    Retrieve all candidates from the collection.
    
    Returns:
        List of candidate dictionaries
    """
    try:
        collection = get_or_create_collection()
        
        # Get all candidates
        results = collection.get(
            include=["metadatas"]
        )
        
        candidates = []
        if results and results['ids']:
            for i, candidate_id in enumerate(results['ids']):
                metadata = results['metadatas'][i]
                candidate = {
                    "id": candidate_id,
                    "name": metadata.get("name", ""),
                    "skills": metadata.get("skills", "").split(", ") if metadata.get("skills") else [],
                    "experience": metadata.get("experience", ""),
                    "education": metadata.get("education", ""),
                    "projects": metadata.get("projects", "").split("; ") if metadata.get("projects") else []
                }
                candidates.append(candidate)
        
        return candidates
        
    except Exception as e:
        print(f"Error getting all candidates: {e}")
        return []


def delete_candidate(candidate_id: str) -> bool:
    """
    Delete a candidate from the collection.
    
    Args:
        candidate_id: Unique identifier for the candidate to delete
        
    Returns:
        True if deleted successfully, False otherwise
    """
    try:
        collection = get_or_create_collection()
        
        # Delete the candidate
        collection.delete(
            ids=[candidate_id]
        )
        
        print(f"Deleted candidate: {candidate_id}")
        return True
        
    except Exception as e:
        print(f"Error deleting candidate: {e}")
        return False

# Initialize the global collection
collection = get_or_create_collection()

