import os
from typing import Dict
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize Gemini API
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# Initialize the model - using the latest stable Gemini model
model = genai.GenerativeModel('gemini-2.0-flash-exp')

# Simple in-memory cache for explanations
explanation_cache: Dict[str, str] = {}

def generate_explanation(job_text: str, candidate_profile: Dict) -> str:
    """
    Generate explanation for why a candidate matches a job using Gemini LLM.
    
    Args:
        job_text: Job description text
        candidate_profile: Candidate profile dictionary
        
    Returns:
        Explanation text
    """
    candidate_id = candidate_profile.get('id', '')
    
    # Check cache first
    if candidate_id in explanation_cache:
        return explanation_cache[candidate_id]
    
    try:
        # Prepare candidate information
        name = candidate_profile.get('name', 'Unknown')
        skills = ', '.join(candidate_profile.get('skills', []))
        experience = candidate_profile.get('experience', 'Not specified')
        education = candidate_profile.get('education', 'Not specified')
        projects = candidate_profile.get('projects', [])
        projects_text = '\n'.join([f"- {p}" for p in projects]) if projects else 'None listed'
        
        # Create prompt for LLM
        prompt = f"""You are a professional recruiter. Explain why this candidate is a good match for a job position.

Candidate Profile:
- Name: {name}
- Skills: {skills}
- Experience: {experience}
- Education: {education}
- Key Projects:
{projects_text}

Provide a concise explanation (2-3 sentences) highlighting:
1. The most relevant skills that match the role
2. Relevant experience level
3. Notable projects or achievements that demonstrate capability

Keep the tone professional and focus on concrete qualifications. Do not make up information not present in the profile."""

        # Generate explanation
        response = model.generate_content(prompt)
        explanation = response.text.strip()
        
        # Cache the explanation
        explanation_cache[candidate_id] = explanation
        
        return explanation
        
    except Exception as e:
        print(f"Error generating explanation: {e}")
        # Fallback to simple template-based explanation
        return generate_fallback_explanation(candidate_profile)

def generate_fallback_explanation(candidate_profile: Dict) -> str:
    """
    Generate a simple template-based explanation as fallback.
    
    Args:
        candidate_profile: Candidate profile dictionary
        
    Returns:
        Fallback explanation text
    """
    name = candidate_profile.get('name', 'This candidate')
    skills = candidate_profile.get('skills', [])
    experience = candidate_profile.get('experience', 'relevant experience')
    
    top_skills = ', '.join(skills[:3]) if len(skills) >= 3 else ', '.join(skills)
    
    explanation = f"{name} is a strong match with {experience} of experience. "
    
    if skills:
        explanation += f"Key technical skills include {top_skills}, which align well with the role requirements. "
    
    projects = candidate_profile.get('projects', [])
    if projects:
        explanation += f"Their project experience demonstrates practical application of these skills in real-world scenarios."
    
    return explanation

def clear_cache():
    """Clear the explanation cache"""
    global explanation_cache
    explanation_cache.clear()

