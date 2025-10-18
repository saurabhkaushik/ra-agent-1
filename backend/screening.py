"""
Screening Questions Generator Module
Generates tailored screening questions for candidates based on job requirements
"""

import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

def generate_screening_questions(candidate_profile: dict, job_description: str) -> list[str]:
    """
    Generate 10 screening questions to assess candidate suitability for the job.
    
    Args:
        candidate_profile: Dictionary containing candidate information
        job_description: The job description text
        
    Returns:
        List of 10 screening questions
    """
    # Format candidate information
    candidate_text = f"""
Candidate: {candidate_profile.get('name', 'Unknown')}
Experience: {candidate_profile.get('experience', 'N/A')}
Skills: {', '.join(candidate_profile.get('skills', []))}
Education: {candidate_profile.get('education', 'N/A')}
Projects: {', '.join(candidate_profile.get('projects', [])) if candidate_profile.get('projects') else 'None listed'}
"""
    
    # Create prompt for generating screening questions
    prompt = f"""You are a recruitment expert. Based on the following job description and candidate profile, generate exactly 10 insightful screening questions to assess the candidate's suitability for this role.

JOB DESCRIPTION:
{job_description}

CANDIDATE PROFILE:
{candidate_text}

Generate 10 screening questions that:
1. Assess technical skills and experience relevant to the job
2. Evaluate problem-solving abilities
3. Test knowledge of required technologies/tools
4. Explore past project experiences
5. Assess cultural fit and soft skills
6. Verify depth of expertise in key areas
7. Challenge the candidate on complex scenarios
8. Evaluate their approach to real-world situations

Format your response as a numbered list of exactly 10 questions, one question per line.
Each question should be:
- Specific and relevant to both the job and candidate
- Open-ended to encourage detailed responses
- Designed to reveal the candidate's true capabilities
- Professional and respectful in tone

Example format:
1. [Question 1]
2. [Question 2]
...and so on.

Generate the 10 screening questions now:"""
    
    try:
        # Use Gemini to generate questions
        model = genai.GenerativeModel('gemini-2.0-flash-exp')
        response = model.generate_content(prompt)
        
        # Parse the response to extract questions
        questions_text = response.text.strip()
        
        # Split by lines and extract numbered questions
        questions = []
        for line in questions_text.split('\n'):
            line = line.strip()
            # Look for lines starting with numbers (1., 2., etc.)
            if line and (line[0].isdigit() or line.startswith('**')):
                # Remove numbering and asterisks
                question = line.lstrip('0123456789.').lstrip('*').strip()
                if question and len(question) > 10:  # Ensure it's not just a number
                    questions.append(question)
        
        # Ensure we have exactly 10 questions
        if len(questions) < 10:
            # If we got fewer questions, add generic ones
            generic_questions = [
                "Can you walk me through a challenging project you've worked on and how you overcame obstacles?",
                "How do you stay updated with the latest technologies and industry trends?",
                "Describe a situation where you had to collaborate with a difficult team member.",
                "What's your approach to debugging complex issues in production?",
                "How do you prioritize tasks when working on multiple projects simultaneously?",
            ]
            while len(questions) < 10:
                questions.append(generic_questions[len(questions) % len(generic_questions)])
        
        # Return exactly 10 questions
        return questions[:10]
        
    except Exception as e:
        print(f"Error generating screening questions: {e}")
        # Return fallback questions if generation fails
        return [
            "Can you describe your experience with the key technologies mentioned in the job description?",
            "What's the most complex project you've worked on, and what was your role?",
            "How do you approach learning new technologies or frameworks?",
            "Can you walk me through your problem-solving process when facing a technical challenge?",
            "Describe a time when you had to meet a tight deadline. How did you manage it?",
            "What interests you most about this position and our company?",
            "How do you ensure code quality and maintainability in your projects?",
            "Can you give an example of a time you received constructive criticism and how you handled it?",
            "What's your experience with collaborative development and version control?",
            "Where do you see yourself professionally in the next 2-3 years?"
        ]

