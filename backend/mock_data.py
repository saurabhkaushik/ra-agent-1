from typing import List, Dict
from embeddings import generate_embedding
from vector_store import store_candidate_embeddings, collection_exists

def load_mock_candidates() -> List[Dict]:
    """
    Generate mock candidate profiles with diverse skill sets.
    
    Returns:
        List of candidate profile dictionaries
    """
    candidates = [
        {
            "id": "cand_001",
            "name": "Sarah Chen",
            "skills": ["Python", "Machine Learning", "TensorFlow", "PyTorch", "Data Science", "SQL"],
            "experience": "5 years",
            "education": "MS in Computer Science, Stanford University",
            "projects": [
                "Built recommendation system for e-commerce platform",
                "Developed NLP model for sentiment analysis",
                "Created ML pipeline for fraud detection"
            ]
        },
        {
            "id": "cand_002",
            "name": "Michael Rodriguez",
            "skills": ["React", "TypeScript", "Node.js", "GraphQL", "AWS", "Docker"],
            "experience": "6 years",
            "education": "BS in Software Engineering, MIT",
            "projects": [
                "Led frontend development for SaaS platform",
                "Built real-time collaboration features",
                "Architected microservices backend"
            ]
        },
        {
            "id": "cand_003",
            "name": "Emily Watson",
            "skills": ["DevOps", "Kubernetes", "Terraform", "CI/CD", "AWS", "Python"],
            "experience": "4 years",
            "education": "BS in Computer Science, UC Berkeley",
            "projects": [
                "Automated infrastructure deployment",
                "Reduced deployment time by 70%",
                "Implemented monitoring and alerting system"
            ]
        },
        {
            "id": "cand_004",
            "name": "David Kim",
            "skills": ["Java", "Spring Boot", "Microservices", "PostgreSQL", "Redis", "Kafka"],
            "experience": "7 years",
            "education": "MS in Software Engineering, Carnegie Mellon",
            "projects": [
                "Designed distributed payment processing system",
                "Built event-driven architecture",
                "Optimized database queries for high traffic"
            ]
        },
        {
            "id": "cand_005",
            "name": "Jessica Martinez",
            "skills": ["React Native", "iOS", "Swift", "Android", "Kotlin", "Firebase"],
            "experience": "5 years",
            "education": "BS in Computer Science, Georgia Tech",
            "projects": [
                "Developed cross-platform mobile app with 1M+ downloads",
                "Implemented offline-first architecture",
                "Built real-time chat functionality"
            ]
        },
        {
            "id": "cand_006",
            "name": "Alex Thompson",
            "skills": ["Python", "Django", "FastAPI", "PostgreSQL", "Docker", "REST APIs"],
            "experience": "4 years",
            "education": "BS in Computer Science, University of Washington",
            "projects": [
                "Built RESTful APIs for fintech application",
                "Implemented authentication and authorization",
                "Optimized API response times"
            ]
        },
        {
            "id": "cand_007",
            "name": "Priya Patel",
            "skills": ["Data Engineering", "Apache Spark", "Airflow", "Python", "SQL", "AWS"],
            "experience": "6 years",
            "education": "MS in Data Science, Columbia University",
            "projects": [
                "Built data pipeline processing 10TB daily",
                "Designed data warehouse architecture",
                "Implemented ETL workflows"
            ]
        },
        {
            "id": "cand_008",
            "name": "James Wilson",
            "skills": ["Vue.js", "JavaScript", "Node.js", "MongoDB", "Express", "Docker"],
            "experience": "3 years",
            "education": "BS in Web Development, NYU",
            "projects": [
                "Developed e-commerce platform frontend",
                "Built admin dashboard with analytics",
                "Implemented payment gateway integration"
            ]
        },
        {
            "id": "cand_009",
            "name": "Olivia Brown",
            "skills": ["Machine Learning", "Computer Vision", "OpenCV", "Python", "TensorFlow", "Deep Learning"],
            "experience": "5 years",
            "education": "PhD in Computer Vision, MIT",
            "projects": [
                "Developed object detection system for autonomous vehicles",
                "Built facial recognition system",
                "Created image segmentation model"
            ]
        },
        {
            "id": "cand_010",
            "name": "Ryan Lee",
            "skills": ["Go", "Kubernetes", "Docker", "gRPC", "Microservices", "PostgreSQL"],
            "experience": "5 years",
            "education": "BS in Computer Science, Stanford",
            "projects": [
                "Built high-performance API gateway",
                "Designed scalable microservices architecture",
                "Implemented service mesh with Istio"
            ]
        },
        {
            "id": "cand_011",
            "name": "Sophia Anderson",
            "skills": ["React", "Redux", "TypeScript", "Jest", "Cypress", "Tailwind CSS"],
            "experience": "4 years",
            "education": "BS in Computer Science, UCLA",
            "projects": [
                "Built component library for design system",
                "Implemented comprehensive testing suite",
                "Optimized frontend performance"
            ]
        },
        {
            "id": "cand_012",
            "name": "Marcus Johnson",
            "skills": ["Cybersecurity", "Penetration Testing", "Python", "Network Security", "OWASP", "AWS"],
            "experience": "6 years",
            "education": "MS in Cybersecurity, Georgia Tech",
            "projects": [
                "Conducted security audits for Fortune 500 companies",
                "Implemented zero-trust architecture",
                "Built security monitoring system"
            ]
        },
        {
            "id": "cand_013",
            "name": "Emma Davis",
            "skills": ["Product Management", "Agile", "SQL", "Analytics", "User Research", "Jira"],
            "experience": "5 years",
            "education": "MBA, Harvard Business School",
            "projects": [
                "Launched 3 successful products",
                "Increased user engagement by 150%",
                "Led cross-functional teams"
            ]
        },
        {
            "id": "cand_014",
            "name": "Daniel Garcia",
            "skills": ["Rust", "Systems Programming", "C++", "Performance Optimization", "Linux", "Embedded Systems"],
            "experience": "7 years",
            "education": "MS in Computer Engineering, MIT",
            "projects": [
                "Built high-performance trading system",
                "Optimized memory management",
                "Developed low-latency network protocols"
            ]
        },
        {
            "id": "cand_015",
            "name": "Ava Martinez",
            "skills": ["Angular", "TypeScript", "RxJS", "NgRx", "Azure", "C#"],
            "experience": "4 years",
            "education": "BS in Software Engineering, University of Texas",
            "projects": [
                "Built enterprise resource planning system",
                "Implemented state management with NgRx",
                "Developed reusable component library"
            ]
        },
        {
            "id": "cand_016",
            "name": "Liam Taylor",
            "skills": ["Blockchain", "Solidity", "Ethereum", "Web3", "JavaScript", "Smart Contracts"],
            "experience": "3 years",
            "education": "BS in Computer Science, Cornell",
            "projects": [
                "Developed DeFi protocol",
                "Built NFT marketplace",
                "Audited smart contracts for security"
            ]
        },
        {
            "id": "cand_017",
            "name": "Isabella White",
            "skills": ["UI/UX Design", "Figma", "HTML", "CSS", "JavaScript", "User Research"],
            "experience": "5 years",
            "education": "BFA in Interaction Design, RISD",
            "projects": [
                "Redesigned mobile app increasing retention by 40%",
                "Created design system for enterprise software",
                "Conducted user research studies"
            ]
        },
        {
            "id": "cand_018",
            "name": "Noah Harris",
            "skills": ["Python", "FastAPI", "Redis", "Celery", "RabbitMQ", "Microservices"],
            "experience": "5 years",
            "education": "BS in Computer Science, University of Michigan",
            "projects": [
                "Built asynchronous task processing system",
                "Implemented caching layer reducing latency by 60%",
                "Designed event-driven microservices"
            ]
        },
        {
            "id": "cand_019",
            "name": "Mia Robinson",
            "skills": ["Data Science", "R", "Python", "Statistical Analysis", "Tableau", "Machine Learning"],
            "experience": "4 years",
            "education": "MS in Statistics, Duke University",
            "projects": [
                "Built predictive models for customer churn",
                "Created interactive dashboards for executives",
                "Conducted A/B testing analysis"
            ]
        },
        {
            "id": "cand_020",
            "name": "Ethan Clark",
            "skills": ["iOS Development", "Swift", "SwiftUI", "Core Data", "Combine", "UIKit"],
            "experience": "6 years",
            "education": "BS in Computer Science, USC",
            "projects": [
                "Developed top-rated iOS app",
                "Implemented complex animations and transitions",
                "Built offline-first architecture"
            ]
        },
        {
            "id": "cand_021",
            "name": "Charlotte Lewis",
            "skills": ["Salesforce", "Apex", "Lightning Web Components", "JavaScript", "Integration", "CRM"],
            "experience": "5 years",
            "education": "BS in Information Systems, Boston University",
            "projects": [
                "Customized Salesforce for enterprise clients",
                "Built custom Lightning components",
                "Integrated third-party APIs"
            ]
        },
        {
            "id": "cand_022",
            "name": "William Walker",
            "skills": ["PHP", "Laravel", "MySQL", "Vue.js", "Redis", "Docker"],
            "experience": "6 years",
            "education": "BS in Web Development, University of Florida",
            "projects": [
                "Built content management system",
                "Developed e-commerce platform",
                "Optimized database performance"
            ]
        },
        {
            "id": "cand_023",
            "name": "Amelia Hall",
            "skills": ["QA Engineering", "Selenium", "Python", "Test Automation", "CI/CD", "Jira"],
            "experience": "4 years",
            "education": "BS in Computer Science, Penn State",
            "projects": [
                "Built automated testing framework",
                "Reduced bug escape rate by 80%",
                "Implemented continuous testing pipeline"
            ]
        },
        {
            "id": "cand_024",
            "name": "Benjamin Young",
            "skills": ["Android Development", "Kotlin", "Jetpack Compose", "MVVM", "Room", "Retrofit"],
            "experience": "5 years",
            "education": "BS in Mobile Development, University of Illinois",
            "projects": [
                "Developed Android app with 500K+ downloads",
                "Implemented modern Android architecture",
                "Built offline-first features"
            ]
        },
        {
            "id": "cand_025",
            "name": "Harper Allen",
            "skills": ["Cloud Architecture", "AWS", "Azure", "Terraform", "Serverless", "Lambda"],
            "experience": "7 years",
            "education": "MS in Cloud Computing, Georgia Tech",
            "projects": [
                "Designed multi-cloud architecture",
                "Migrated monolith to serverless",
                "Reduced infrastructure costs by 50%"
            ]
        },
        {
            "id": "cand_026",
            "name": "Lucas King",
            "skills": ["Ruby on Rails", "Ruby", "PostgreSQL", "Sidekiq", "Redis", "Heroku"],
            "experience": "6 years",
            "education": "BS in Computer Science, University of Colorado",
            "projects": [
                "Built SaaS platform from scratch",
                "Implemented background job processing",
                "Scaled application to handle 1M users"
            ]
        },
        {
            "id": "cand_027",
            "name": "Evelyn Wright",
            "skills": ["Natural Language Processing", "Python", "BERT", "Transformers", "SpaCy", "Deep Learning"],
            "experience": "4 years",
            "education": "MS in Computational Linguistics, Stanford",
            "projects": [
                "Built chatbot with 95% accuracy",
                "Developed text classification system",
                "Created named entity recognition model"
            ]
        },
        {
            "id": "cand_028",
            "name": "Henry Scott",
            "skills": ["Game Development", "Unity", "C#", "3D Graphics", "Shader Programming", "Unreal Engine"],
            "experience": "5 years",
            "education": "BS in Game Development, DigiPen",
            "projects": [
                "Developed indie game with 100K+ players",
                "Built multiplayer networking system",
                "Created custom shader effects"
            ]
        },
        {
            "id": "cand_029",
            "name": "Abigail Green",
            "skills": ["Technical Writing", "Documentation", "API Documentation", "Markdown", "Git", "Python"],
            "experience": "4 years",
            "education": "BA in Technical Communication, Carnegie Mellon",
            "projects": [
                "Created comprehensive API documentation",
                "Built documentation site with Docusaurus",
                "Wrote developer tutorials"
            ]
        },
        {
            "id": "cand_030",
            "name": "Sebastian Baker",
            "skills": ["Full Stack", "MERN Stack", "MongoDB", "Express", "React", "Node.js"],
            "experience": "5 years",
            "education": "BS in Computer Science, University of Washington",
            "projects": [
                "Built full-stack web applications",
                "Developed RESTful APIs",
                "Implemented real-time features with WebSockets"
            ]
        }
    ]
    
    return candidates

async def initialize_vector_store():
    """
    Initialize vector store with mock candidate data.
    Only populates if the collection is empty.
    """
    # Check if collection already has data
    if collection_exists():
        print("Vector store already initialized, skipping...")
        return
    
    print("Loading mock candidates...")
    candidates = load_mock_candidates()
    
    print(f"Generating embeddings for {len(candidates)} candidates...")
    for candidate in candidates:
        # Create a text representation of the candidate for embedding
        candidate_text = f"""
        Name: {candidate['name']}
        Skills: {', '.join(candidate['skills'])}
        Experience: {candidate['experience']}
        Education: {candidate['education']}
        Projects: {'; '.join(candidate['projects'])}
        """
        
        # Generate embedding
        embedding = generate_embedding(candidate_text.strip())
        
        # Store in vector store
        store_candidate_embeddings(
            candidate_id=candidate['id'],
            embedding=embedding,
            metadata=candidate
        )
    
    print(f"Successfully initialized vector store with {len(candidates)} candidates!")




