"""
RAG-based Chat with Candidate Profiles using Gemini and ChromaDB
"""
import os
import logging
from typing import List, Dict, Any
import google.generativeai as genai

logger = logging.getLogger(__name__)

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

def search_relevant_candidates(collection, query: str, top_k: int = 5) -> List[Dict[str, Any]]:
    """
    Search for relevant candidates based on the query using vector similarity.
    
    Args:
        collection: ChromaDB collection
        query: User's search query
        top_k: Number of top results to return
        
    Returns:
        List of relevant candidate profiles
    """
    try:
        # Generate embedding for the query text
        from embeddings import generate_embedding
        query_embedding = generate_embedding(query)
        
        # Query the vector database using the embedding
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            include=['documents', 'metadatas', 'distances']
        )
        
        candidates = []
        if results and results['documents'] and len(results['documents']) > 0:
            for i, doc in enumerate(results['documents'][0]):
                metadata = results['metadatas'][0][i] if results['metadatas'] else {}
                distance = results['distances'][0][i] if results['distances'] else 0
                
                # Calculate similarity score (1 - distance for cosine similarity)
                # ChromaDB uses L2 distance, convert to similarity (0-1 range)
                similarity_score = 1 / (1 + distance) if distance > 0 else 1.0
                
                candidates.append({
                    'document': doc,
                    'metadata': metadata,
                    'similarity_score': similarity_score,
                    'candidate_id': metadata.get('candidate_id', ''),
                    'name': metadata.get('name', 'Unknown'),
                    'skills': metadata.get('skills', '').split(', ') if metadata.get('skills') else [],
                    'experience': metadata.get('experience', ''),
                })
        
        logger.info(f"Found {len(candidates)} candidates for query: '{query}'")
        return candidates
    except Exception as e:
        logger.error(f"Error searching candidates for query '{query}': {e}")
        
        # Fallback: Try text-based search if embedding fails
        try:
            logger.info("Attempting fallback text-based search...")
            results = collection.query(
                query_texts=[query],
                n_results=top_k,
                include=['documents', 'metadatas', 'distances']
            )
            
            candidates = []
            if results and results['documents'] and len(results['documents']) > 0:
                for i, doc in enumerate(results['documents'][0]):
                    metadata = results['metadatas'][0][i] if results['metadatas'] else {}
                    distance = results['distances'][0][i] if results['distances'] else 0
                    
                    # Calculate similarity score
                    similarity_score = 1 - distance if distance < 1 else 0
                    
                    candidates.append({
                        'document': doc,
                        'metadata': metadata,
                        'similarity_score': similarity_score,
                        'candidate_id': metadata.get('candidate_id', ''),
                        'name': metadata.get('name', 'Unknown'),
                        'skills': metadata.get('skills', '').split(', ') if metadata.get('skills') else [],
                        'experience': metadata.get('experience', ''),
                    })
            
            logger.info(f"Fallback search found {len(candidates)} candidates")
            return candidates
            
        except Exception as fallback_error:
            logger.error(f"Fallback search also failed: {fallback_error}")
            return []

def is_candidate_search_query(query: str) -> bool:
    """
    Determine if the query is asking for candidate search/listings.
    
    Args:
        query: User's question/query
        
    Returns:
        True if the query is about finding/listing candidates, False otherwise
    """
    query_lower = query.lower()
    
    # Keywords that indicate candidate search/listing
    search_keywords = [
        'find', 'search', 'show', 'list', 'get', 'who has', 'candidates with',
        'people with', 'developers with', 'engineers with', 'professionals with',
        'anyone with', 'someone with', 'who can', 'who knows', 'who has experience',
        'compare', 'between', 'vs', 'versus', 'match', 'suitable', 'fit for',
        'recommend', 'suggest', 'best', 'top', 'senior', 'junior', 'experienced'
    ]
    
    # Keywords that indicate general chat (not candidate search)
    general_keywords = [
        'hello', 'hi', 'how are you', 'what can you do', 'help', 'explain',
        'tell me about', 'what is', 'how does', 'why', 'when', 'where',
        'thank you', 'thanks', 'goodbye', 'bye', 'see you'
    ]
    
    # Check for general chat keywords first
    for keyword in general_keywords:
        if keyword in query_lower:
            return False
    
    # Check for search keywords
    for keyword in search_keywords:
        if keyword in query_lower:
            return True
    
    # Check for specific patterns
    search_patterns = [
        r'\b(find|search|show|list|get)\s+(candidates?|people|developers?|engineers?|professionals?)',
        r'\b(who|which)\s+(has|can|knows)',
        r'\b(anyone|someone)\s+(with|who)',
        r'\b(compare|between)\s+',
        r'\b(recommend|suggest)\s+',
        r'\b(best|top)\s+(candidates?|matches?)',
        r'\b(suitable|fit)\s+(for|to)',
        r'\bwith\s+\d+\+?\s*(years?|experience)',
        r'\b(senior|junior|experienced)\s+(developer|engineer|professional)'
    ]
    
    import re
    for pattern in search_patterns:
        if re.search(pattern, query_lower):
            return True
    
    # Default to general chat if no clear indicators
    return False

def generate_chat_response(
    query: str,
    relevant_candidates: List[Dict[str, Any]],
    chat_history: List[Dict[str, str]] = None,
    is_candidate_search: bool = True
) -> str:
    """
    Generate a chat response using Gemini based on the query and relevant candidates.
    
    Args:
        query: User's question/query
        relevant_candidates: List of relevant candidate profiles from vector search
        chat_history: Previous chat messages for context
        is_candidate_search: Whether this is a candidate search query
        
    Returns:
        Generated response text
    """
    try:
        # Build chat history context
        history_context = ""
        if chat_history:
            history_parts = []
            for msg in chat_history[-5:]:  # Last 5 messages for context
                role = msg.get('role', 'user')
                content = msg.get('content', '')
                history_parts.append(f"{role.capitalize()}: {content}")
            history_context = "\n".join(history_parts)
        
        # Create prompt based on query type
        history_section = ""
        if history_context:
            history_section = f"PREVIOUS CONVERSATION:\n{history_context}\n\n"
        
        if is_candidate_search and relevant_candidates:
            # Build context from relevant candidates for search queries
            context_parts = []
            for i, candidate in enumerate(relevant_candidates, 1):
                context_parts.append(f"""
Candidate {i}:
- Name: {candidate['name']}
- ID: {candidate['candidate_id']}
- Skills: {', '.join(candidate['skills'])}
- Experience: {candidate['experience']}
- Similarity Score: {candidate['similarity_score']:.2f}
- Full Profile: {candidate['document']}
""")
            
            context = "\n".join(context_parts)
            
            prompt = f"""You are an AI assistant helping recruiters find and understand candidate profiles. 
You have access to a database of candidate profiles and can answer questions about candidates, their skills, experience, and suitability for roles.

RELEVANT CANDIDATE PROFILES:
{context}

{history_section}USER QUERY: {query}

Please provide a helpful, conversational response based on the candidate profiles above. 

Guidelines:
- If asked about specific candidates, provide detailed information from their profiles
- If asked to find candidates with certain skills, list ALL matching candidates by name with their key qualifications
- If asked to compare candidates, highlight their strengths and differences
- When listing candidates, always include their names and key skills/experience
- Be concise but informative
- Use bullet points for clarity when listing multiple items
- Always mention candidate names when referring to specific profiles
- For queries like "Find candidates with Python and React", list all matching candidates by name
- Format your response using markdown for better readability

RESPONSE:"""
        else:
            # General chat prompt
            prompt = f"""You are a helpful AI assistant for a recruitment platform. You can help with:

1. **Candidate Search & Analysis**: Finding candidates with specific skills, comparing profiles, analyzing qualifications
2. **General Recruitment Questions**: Explaining recruitment processes, best practices, interview tips
3. **Technical Questions**: Explaining technologies, frameworks, programming concepts
4. **General Conversation**: Answering questions about the platform, providing guidance

{history_section}USER QUERY: {query}

Please provide a helpful, conversational response. If the user is asking about candidate search, remind them that they can ask me to find specific candidates or compare profiles.

Guidelines:
- Be friendly and professional
- Provide clear, helpful information
- If asked about candidate search, explain how I can help find candidates
- If asked about technical topics, provide accurate information
- Use markdown formatting for better readability
- Keep responses concise but informative

RESPONSE:"""

        # Generate response using Gemini
        model = genai.GenerativeModel('gemini-2.0-flash-exp')
        response = model.generate_content(prompt)
        
        if response and response.text:
            return response.text.strip()
        else:
            return "I apologize, but I couldn't generate a response. Please try rephrasing your question."
            
    except Exception as e:
        logger.error(f"Error generating chat response: {e}")
        return f"I encountered an error while processing your request. Please try again."

def chat_with_profiles(
    collection,
    query: str,
    chat_history: List[Dict[str, str]] = None,
    top_k: int = 5
) -> Dict[str, Any]:
    """
    Main function to handle chat with profiles.
    
    Args:
        collection: ChromaDB collection
        query: User's question
        chat_history: Previous chat messages
        top_k: Number of candidates to retrieve
        
    Returns:
        Dictionary with response and relevant candidates
    """
    try:
        # Determine if this is a candidate search query
        is_candidate_search = is_candidate_search_query(query)
        
        # Only search for candidates if it's a search query
        relevant_candidates = []
        if is_candidate_search:
            relevant_candidates = search_relevant_candidates(collection, query, top_k)
        
        # Generate response
        response_text = generate_chat_response(
            query, 
            relevant_candidates, 
            chat_history, 
            is_candidate_search
        )
        
        # Format candidate references for frontend (only if it's a search query)
        candidate_references = []
        if is_candidate_search and relevant_candidates:
            candidate_references = [
                {
                    'id': c['candidate_id'],
                    'name': c['name'],
                    'skills': c['skills'],
                    'experience': c['experience'],
                    'similarity_score': round(c['similarity_score'], 2)
                }
                for c in relevant_candidates
            ]
        
        return {
            'response': response_text,
            'relevant_candidates': candidate_references,
            'query': query,
            'is_candidate_search': is_candidate_search
        }
        
    except Exception as e:
        logger.error(f"Error in chat_with_profiles: {e}")
        return {
            'response': "I'm sorry, I encountered an error. Please try again.",
            'relevant_candidates': [],
            'query': query,
            'is_candidate_search': False
        }

