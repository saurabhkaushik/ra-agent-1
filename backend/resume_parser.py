"""
AI-powered Resume and Profile Parser
Extracts structured information from resumes and profiles using Google Gemini
"""
import google.generativeai as genai
import os
from dotenv import load_dotenv
import json
import re
from typing import Dict, List, Optional

load_dotenv()

# Initialize Gemini
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-2.0-flash-exp')


def parse_resume_with_ai(text: str) -> Dict[str, any]:
    """
    Parse resume text and extract structured information using AI
    
    Args:
        text: Resume text content
        
    Returns:
        Dictionary with extracted fields: name, skills, experience, education, projects
    """
    prompt = f"""
You are an expert resume parser. Extract the following information from the resume text below and return it as a JSON object:

1. name: The candidate's full name (string)
2. skills: A list of technical skills (array of strings)
3. experience: Years of experience as a string (e.g., "5 years", "10+ years")
4. education: Educational background (string, include degree and institution)
5. projects: Key projects or achievements (array of strings, max 5)

Rules:
- If information is not found, use empty string for strings or empty array for arrays
- Be concise but include all relevant details
- For skills, focus on technical and professional skills
- For experience, estimate based on work history if not explicitly stated
- For projects, include brief descriptions

Resume Text:
{text}

Return ONLY a valid JSON object with these exact keys: name, skills, experience, education, projects
"""
    
    try:
        response = model.generate_content(prompt)
        result_text = response.text.strip()
        
        # Extract JSON from markdown code blocks if present
        if "```json" in result_text:
            result_text = result_text.split("```json")[1].split("```")[0].strip()
        elif "```" in result_text:
            result_text = result_text.split("```")[1].split("```")[0].strip()
        
        # Parse JSON
        parsed_data = json.loads(result_text)
        
        # Validate and clean data
        return {
            "name": str(parsed_data.get("name", "")).strip(),
            "skills": [s.strip() for s in parsed_data.get("skills", []) if s.strip()],
            "experience": str(parsed_data.get("experience", "")).strip(),
            "education": str(parsed_data.get("education", "")).strip(),
            "projects": [p.strip() for p in parsed_data.get("projects", []) if p.strip()]
        }
        
    except json.JSONDecodeError as e:
        print(f"JSON parsing error: {e}")
        # Fallback to basic extraction
        return extract_basic_info(text)
    except Exception as e:
        print(f"AI parsing error: {e}")
        # Fallback to basic extraction
        return extract_basic_info(text)


def extract_basic_info(text: str) -> Dict[str, any]:
    """
    Fallback method: Basic regex-based extraction if AI parsing fails
    
    Args:
        text: Resume or profile text
        
    Returns:
        Dictionary with basic extracted information
    """
    result = {
        "name": "",
        "skills": [],
        "experience": "",
        "education": "",
        "projects": []
    }
    
    # Extract name (usually first line or first few words)
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    if lines:
        # Name is often in the first 2-3 lines
        result["name"] = lines[0] if len(lines[0]) < 50 else "Candidate"
    
    # Extract skills (common technical skills)
    common_skills = [
        'python', 'java', 'javascript', 'typescript', 'react', 'angular', 'vue',
        'node', 'express', 'django', 'flask', 'fastapi', 'sql', 'mongodb',
        'postgresql', 'mysql', 'aws', 'azure', 'gcp', 'docker', 'kubernetes',
        'git', 'ci/cd', 'agile', 'scrum', 'machine learning', 'ml', 'ai',
        'data science', 'analytics', 'tensorflow', 'pytorch', 'html', 'css',
        'rest api', 'graphql', 'microservices', 'devops', 'linux', 'bash'
    ]
    
    text_lower = text.lower()
    found_skills = []
    for skill in common_skills:
        if skill in text_lower:
            found_skills.append(skill.title())
    
    result["skills"] = list(set(found_skills))[:20]  # Limit to 20 skills
    
    # Extract years of experience
    experience_patterns = [
        r'(\d+)\+?\s*years?\s*(?:of\s*)?experience',
        r'experience\s*:\s*(\d+)\+?\s*years?',
        r'(\d+)\+?\s*yrs'
    ]
    
    for pattern in experience_patterns:
        match = re.search(pattern, text_lower)
        if match:
            years = match.group(1)
            result["experience"] = f"{years} years"
            break
    
    # Extract education (look for degree keywords)
    education_keywords = [
        'bachelor', 'master', 'phd', 'doctorate', 'mba', 'b.s.', 'b.a.',
        'm.s.', 'm.a.', 'university', 'college', 'institute', 'degree'
    ]
    
    education_lines = []
    for line in lines:
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in education_keywords):
            if len(line) < 150:  # Reasonable length for education line
                education_lines.append(line)
    
    if education_lines:
        result["education"] = education_lines[0]
    
    # Extract projects (look for project-related keywords)
    project_keywords = ['project', 'built', 'developed', 'created', 'led', 'designed', 'implemented']
    projects = []
    
    for line in lines:
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in project_keywords):
            if 20 < len(line) < 200:  # Reasonable length for project description
                projects.append(line)
                if len(projects) >= 5:
                    break
    
    result["projects"] = projects
    
    return result


def parse_linkedin_profile(text: str) -> Dict[str, any]:
    """
    Parse LinkedIn profile with specific handling
    
    Args:
        text: LinkedIn profile text
        
    Returns:
        Parsed profile data
    """
    # LinkedIn profiles often have more structured content
    # Use AI parsing which works better for LinkedIn
    return parse_resume_with_ai(text)


def parse_github_profile(text: str) -> Dict[str, any]:
    """
    Parse GitHub profile with specific handling
    
    Args:
        text: GitHub profile text
        
    Returns:
        Parsed profile data
    """
    result = parse_resume_with_ai(text)
    
    # GitHub profiles are heavy on projects, light on formal experience
    # Adjust the extraction accordingly
    if not result.get("experience") and result.get("projects"):
        # Estimate experience based on number of projects
        num_projects = len(result.get("projects", []))
        if num_projects > 20:
            result["experience"] = "5+ years"
        elif num_projects > 10:
            result["experience"] = "3-5 years"
        elif num_projects > 5:
            result["experience"] = "2-3 years"
        else:
            result["experience"] = "1-2 years"
    
    return result


def validate_parsed_data(data: Dict[str, any], source_name: str = None) -> Dict[str, any]:
    """
    Validate and clean parsed data
    
    Args:
        data: Parsed data dictionary
        source_name: Optional source name to use if name is missing
        
    Returns:
        Validated and cleaned data
    """
    # Ensure all required fields exist
    validated = {
        "name": data.get("name", source_name or "Candidate").strip(),
        "skills": data.get("skills", []),
        "experience": data.get("experience", "").strip(),
        "education": data.get("education", "").strip(),
        "projects": data.get("projects", [])
    }
    
    # Clean skills - remove duplicates and empty strings
    validated["skills"] = list(set([s.strip() for s in validated["skills"] if s.strip()]))
    
    # Clean projects - remove empty strings
    validated["projects"] = [p.strip() for p in validated["projects"] if p.strip()]
    
    # Ensure name is not empty
    if not validated["name"] or validated["name"] == "Candidate":
        # Try to extract from first line of text if available
        if source_name:
            validated["name"] = source_name
    
    # Add defaults if fields are empty
    if not validated["experience"]:
        validated["experience"] = "Not specified"
    
    if not validated["education"]:
        validated["education"] = "Not specified"
    
    if not validated["skills"]:
        validated["skills"] = ["General"]
    
    return validated


def create_searchable_text(parsed_data: Dict[str, any]) -> str:
    """
    Create a comprehensive searchable text from parsed data
    
    Args:
        parsed_data: Dictionary with parsed fields
        
    Returns:
        Formatted text for embedding generation
    """
    text_parts = []
    
    if parsed_data.get("name"):
        text_parts.append(f"Name: {parsed_data['name']}")
    
    if parsed_data.get("skills"):
        text_parts.append(f"Skills: {', '.join(parsed_data['skills'])}")
    
    if parsed_data.get("experience"):
        text_parts.append(f"Experience: {parsed_data['experience']}")
    
    if parsed_data.get("education"):
        text_parts.append(f"Education: {parsed_data['education']}")
    
    if parsed_data.get("projects"):
        text_parts.append(f"Projects:\n" + "\n".join(f"- {p}" for p in parsed_data['projects']))
    
    return "\n\n".join(text_parts)




