import os
import json
from typing import List, Dict
import google.generativeai as genai
from dotenv import load_dotenv
from models import AssessmentAnswer, QuestionScore

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY environment variable not set.")

# Configure Gemini API
genai.configure(api_key=GEMINI_API_KEY)

# Initialize Gemini model
model = genai.GenerativeModel('gemini-2.0-flash-exp')

def evaluate_assessment(
    candidate: Dict,
    job_description: str,
    answers: List[AssessmentAnswer]
) -> Dict:
    """
    Evaluates a candidate's assessment answers using LLM.
    
    Returns a comprehensive evaluation with:
    - Score for each answer (0-10)
    - Average score
    - Overall assessment
    - Strengths and areas for improvement
    - Recommendations
    """
    
    candidate_profile = f"""
    Candidate Name: {candidate.get('name', 'N/A')}
    Skills: {', '.join(candidate.get('skills', []))}
    Experience: {candidate.get('experience', 'N/A')}
    Education: {candidate.get('education', 'N/A')}
    Projects: {', '.join(candidate.get('projects', []))}
    """
    
    # Prepare Q&A text
    qa_text = ""
    for i, answer in enumerate(answers, 1):
        qa_text += f"\n\nQuestion {i}: {answer.question}\n"
        qa_text += f"Answer: {answer.answer if answer.answer.strip() else '[No answer provided]'}\n"
    
    prompt = f"""
    You are an expert HR recruiter and technical interviewer. Your task is to evaluate a candidate's assessment answers 
    for a job position and provide a comprehensive evaluation report.

    **Candidate Profile:**
    {candidate_profile}

    **Job Description:**
    {job_description}

    **Assessment Questions and Answers:**
    {qa_text}

    **Your Task:**
    Evaluate each answer and provide a comprehensive assessment report in the following JSON format:

    {{
        "job_title": "Extract or infer the job title from the job description",
        "question_scores": [
            {{
                "question": "Question text",
                "answer": "Answer text",
                "score": 8.5,
                "feedback": "Detailed feedback on this answer (2-3 sentences)"
            }}
        ],
        "overall_assessment": "A comprehensive paragraph (4-5 sentences) about the candidate's overall performance",
        "strengths": [
            "Specific strength 1",
            "Specific strength 2",
            "Specific strength 3"
        ],
        "areas_for_improvement": [
            "Specific area for improvement 1",
            "Specific area for improvement 2"
        ],
        "recommendations": [
            "Specific actionable recommendation 1",
            "Specific actionable recommendation 2",
            "Specific actionable recommendation 3"
        ],
        "hiring_recommendation": "One of: 'Strongly Recommend', 'Recommend', 'Recommend with Reservations', 'Do Not Recommend'"
    }}

    **Scoring Criteria (out of 10):**
    - 9-10: Exceptional answer, demonstrates deep understanding and expertise
    - 7-8: Strong answer, shows good knowledge and competence
    - 5-6: Adequate answer, meets basic requirements
    - 3-4: Weak answer, lacks depth or has significant gaps
    - 1-2: Poor answer, demonstrates insufficient knowledge
    - 0: No answer or completely irrelevant

    **Important:**
    - Be fair but critical in your evaluation
    - Consider the job requirements when scoring
    - Provide constructive feedback
    - If an answer is empty or "[No answer provided]", give it a score of 0
    - Be specific in strengths, areas for improvement, and recommendations
    - Return ONLY valid JSON, no markdown formatting or code blocks
    """
    
    try:
        response = model.generate_content(prompt)
        result_text = response.text.strip()
        
        # Remove markdown code blocks if present
        if result_text.startswith("```json"):
            result_text = result_text[7:]
        if result_text.startswith("```"):
            result_text = result_text[3:]
        if result_text.endswith("```"):
            result_text = result_text[:-3]
        result_text = result_text.strip()
        
        # Parse JSON response
        evaluation = json.loads(result_text)
        
        # Calculate average score
        if evaluation.get('question_scores'):
            total_score = sum(q['score'] for q in evaluation['question_scores'])
            average_score = total_score / len(evaluation['question_scores'])
            evaluation['average_score'] = round(average_score, 2)
            evaluation['total_score'] = round(total_score, 2)
        else:
            evaluation['average_score'] = 0.0
            evaluation['total_score'] = 0.0
        
        return evaluation
        
    except json.JSONDecodeError as e:
        print(f"Error parsing LLM response as JSON: {e}")
        print(f"Raw response: {result_text}")
        # Return a fallback evaluation
        return create_fallback_evaluation(answers)
    except Exception as e:
        print(f"Error evaluating assessment with LLM: {e}")
        return create_fallback_evaluation(answers)


def create_fallback_evaluation(answers: List[AssessmentAnswer]) -> Dict:
    """
    Creates a fallback evaluation if LLM fails.
    """
    question_scores = []
    for answer in answers:
        score = 5.0 if answer.answer.strip() else 0.0
        question_scores.append({
            "question": answer.question,
            "answer": answer.answer,
            "score": score,
            "feedback": "Unable to generate detailed feedback at this time."
        })
    
    total_score = sum(q['score'] for q in question_scores)
    average_score = total_score / len(question_scores) if question_scores else 0.0
    
    return {
        "job_title": "Position",
        "question_scores": question_scores,
        "average_score": round(average_score, 2),
        "total_score": round(total_score, 2),
        "overall_assessment": "Assessment evaluation is temporarily unavailable. Please review answers manually.",
        "strengths": ["Completed the assessment"],
        "areas_for_improvement": ["Manual review recommended"],
        "recommendations": ["Please conduct manual review of responses"],
        "hiring_recommendation": "Recommend with Reservations"
    }

