from typing import Dict
import re

def calculate_relevance_score(
    job_text: str,
    candidate: Dict,
    similarity_score: float
) -> float:
    """
    Calculate relevance score combining multiple factors.
    
    Args:
        job_text: Job description text
        candidate: Candidate profile dictionary
        similarity_score: Semantic similarity score from vector search
        
    Returns:
        Normalized relevance score between 0 and 1
    """
    # Weight distribution
    SEMANTIC_WEIGHT = 0.60
    KEYWORD_WEIGHT = 0.25
    EXPERIENCE_WEIGHT = 0.15
    
    # 1. Semantic similarity score (already normalized 0-1)
    semantic_component = similarity_score * SEMANTIC_WEIGHT
    
    # 2. Keyword overlap score
    keyword_component = calculate_keyword_overlap(job_text, candidate) * KEYWORD_WEIGHT
    
    # 3. Experience match score
    experience_component = calculate_experience_match(job_text, candidate) * EXPERIENCE_WEIGHT
    
    # Combine all components
    total_score = semantic_component + keyword_component + experience_component
    
    # Ensure score is between 0 and 1
    return min(max(total_score, 0.0), 1.0)

def calculate_keyword_overlap(job_text: str, candidate: Dict) -> float:
    """
    Calculate keyword overlap between job description and candidate skills.
    
    Args:
        job_text: Job description text
        candidate: Candidate profile dictionary
        
    Returns:
        Keyword overlap score between 0 and 1
    """
    # Convert to lowercase for case-insensitive matching
    job_text_lower = job_text.lower()
    
    # Get candidate skills
    candidate_skills = candidate.get('skills', [])
    if not candidate_skills:
        return 0.0
    
    # Count how many skills appear in the job description
    matched_skills = 0
    for skill in candidate_skills:
        skill_lower = skill.lower()
        # Use word boundary regex to avoid partial matches
        pattern = r'\b' + re.escape(skill_lower) + r'\b'
        if re.search(pattern, job_text_lower):
            matched_skills += 1
    
    # Calculate overlap ratio
    overlap_ratio = matched_skills / len(candidate_skills) if candidate_skills else 0.0
    
    return overlap_ratio

def calculate_experience_match(job_text: str, candidate: Dict) -> float:
    """
    Calculate experience level match between job requirements and candidate.
    
    Args:
        job_text: Job description text
        candidate: Candidate profile dictionary
        
    Returns:
        Experience match score between 0 and 1
    """
    # Extract years from candidate experience
    candidate_experience = candidate.get('experience', '')
    candidate_years = extract_years(candidate_experience)
    
    if candidate_years is None:
        return 0.5  # Neutral score if we can't determine experience
    
    # Try to extract required years from job description
    job_text_lower = job_text.lower()
    
    # Common patterns for experience requirements
    patterns = [
        r'(\d+)\+?\s*years?\s+(?:of\s+)?experience',
        r'(\d+)\+?\s*yrs?\s+(?:of\s+)?experience',
        r'minimum\s+(?:of\s+)?(\d+)\s+years?',
        r'at least\s+(\d+)\s+years?',
    ]
    
    required_years = None
    for pattern in patterns:
        match = re.search(pattern, job_text_lower)
        if match:
            required_years = int(match.group(1))
            break
    
    if required_years is None:
        # No specific requirement found, give partial credit
        # Prefer candidates with 3-7 years (mid-level)
        if 3 <= candidate_years <= 7:
            return 0.8
        elif candidate_years < 3:
            return 0.6
        else:
            return 0.7
    
    # Calculate match based on required vs actual experience
    if candidate_years >= required_years:
        # Candidate meets or exceeds requirement
        # Perfect match if within 2 years of requirement
        # Slight penalty for being significantly overqualified
        diff = candidate_years - required_years
        if diff <= 2:
            return 1.0
        elif diff <= 5:
            return 0.9
        else:
            return 0.8  # Might be overqualified
    else:
        # Candidate has less experience than required
        # Penalize based on how far below
        ratio = candidate_years / required_years
        return max(ratio * 0.7, 0.3)  # At least 0.3 to not completely disqualify

def extract_years(experience_text: str) -> int:
    """
    Extract number of years from experience text.
    
    Args:
        experience_text: Text like "5 years" or "3-5 years"
        
    Returns:
        Number of years as integer, or None if not found
    """
    if not experience_text:
        return None
    
    # Look for patterns like "5 years", "3-5 years", etc.
    match = re.search(r'(\d+)', experience_text)
    if match:
        return int(match.group(1))
    
    return None




