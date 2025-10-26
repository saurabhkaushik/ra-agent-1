"""
Recruitment Portal Integration Module
Handles API integrations with various recruitment platforms
"""
import requests
import json
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
import os
from datetime import datetime

@dataclass
class ProfileResult:
    id: str
    name: str
    title: str
    company: str
    location: str
    experience: str
    skills: List[str]
    education: str
    profile_url: str
    match_score: float
    portal: str
    summary: str
    last_active: str
    profile_image: Optional[str] = None

class RecruitmentPortalAPI:
    """Base class for recruitment portal API integrations"""
    
    def __init__(self, api_key: str, base_url: str):
        self.api_key = api_key
        self.base_url = base_url
        self.headers = {
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json'
        }
    
    def search_profiles(self, job_description: str, filters: Optional[Dict] = None) -> List[ProfileResult]:
        """Search for profiles based on job description"""
        raise NotImplementedError("Subclasses must implement search_profiles")



class BullhornAPI(RecruitmentPortalAPI):
    """Bullhorn API integration using official REST API"""
    
    def __init__(self, api_key: str, base_url: str):
        self.api_key = api_key
        self.base_url = base_url
        self.headers = {
            'Content-Type': 'application/json'
        }
        self.session_token = None
        self.corp_token = None
        self.rest_url = None
        self._authenticate()
    
    def _authenticate(self):
        """Authenticate with Bullhorn API to get session token"""
        try:
            # Step 1: Get login info to determine correct data center
            login_info_url = f"https://rest.bullhornstaffing.com/rest-services/loginInfo?username={self.api_key}"
            response = requests.get(login_info_url, timeout=30)
            response.raise_for_status()
            
            login_data = response.json()
            self.corp_token = login_data.get('corpToken')
            self.rest_url = login_data.get('restUrl')
            
            if not self.corp_token or not self.rest_url:
                print(f"🔍 Bullhorn API: Failed to get corp token or rest URL")
                return
            
            # Step 2: Login to get session token
            login_url = f"{self.rest_url}/login"
            login_payload = {
                "username": self.api_key,
                "password": os.getenv('BULLHORN_PASSWORD', ''),  # Password should be in env
                "client_id": os.getenv('BULLHORN_CLIENT_ID', ''),
                "client_secret": os.getenv('BULLHORN_CLIENT_SECRET', '')
            }
            
            login_response = requests.post(login_url, json=login_payload, timeout=30)
            login_response.raise_for_status()
            
            login_result = login_response.json()
            self.session_token = login_result.get('BhRestToken')
            
            if self.session_token:
                print(f"🔍 Bullhorn API: Successfully authenticated, session token obtained")
                # Update headers with session token
                self.headers['BhRestToken'] = self.session_token
            else:
                print(f"🔍 Bullhorn API: Failed to get session token")
                
        except Exception as e:
            print(f"🔍 Bullhorn API: Authentication error: {e}")
    
    def search_profiles(self, job_description: str, filters: Optional[Dict] = None) -> List[ProfileResult]:
        """Search Bullhorn candidate database using official search API"""
        try:
            if not self.session_token:
                print(f"🔍 Bullhorn API: No session token available, skipping search")
                return []
            
            # Build search query using Lucene syntax
            search_query = self._build_bullhorn_query(job_description, filters)
            print(f"🔍 Bullhorn API: Search query: '{search_query}'")
            
            # Use the search endpoint as per Bullhorn API docs
            search_url = f"{self.rest_url}/{self.corp_token}/search/Candidate"
            
            # Build search parameters
            params = {
                'query': search_query,
                'fields': 'id,firstName,lastName,title,companyName,address(city,state),skills,name,dateLastModified,email,phone,summary',
                'count': 20,
                'start': 0,
                'BhRestToken': self.session_token
            }
            
            print(f"🔍 Bullhorn API: Making search request to {search_url}")
            print(f"🔍 Bullhorn API: Search params: {params}")
            
            response = requests.get(search_url, params=params, headers=self.headers, timeout=30)
            
            print(f"🔍 Bullhorn API: Response status: {response.status_code}")
            
            if response.status_code != 200:
                print(f"🔍 Bullhorn API: Error response: {response.text}")
                response.raise_for_status()
            
            data = response.json()
            print(f"🔍 Bullhorn API: Response data keys: {list(data.keys()) if isinstance(data, dict) else 'Not a dict'}")
            
            return self._parse_bullhorn_results(data, job_description)
            
        except Exception as e:
            print(f"🔍 Bullhorn API: Search error: {e}")
            import traceback
            print(f"🔍 Bullhorn API: Traceback: {traceback.format_exc()}")
            return []
    
    def _build_bullhorn_query(self, job_description: str, filters: Optional[Dict] = None) -> str:
        """Build Lucene search query for Bullhorn API"""
        print(f"🔍 Bullhorn Query Builder: Input job description: '{job_description[:100]}...'")
        
        query_parts = []
        
        # Extract job title keywords
        title_keywords = ['engineer', 'developer', 'manager', 'analyst', 'specialist', 'lead', 'senior', 'junior', 'architect']
        found_titles = [keyword for keyword in title_keywords if keyword in job_description.lower()]
        print(f"🔍 Bullhorn Query Builder: Found title keywords: {found_titles}")
        if found_titles:
            title_query = ' OR '.join([f'title:"{keyword}"' for keyword in found_titles[:3]])
            query_parts.append(f"({title_query})")
        
        # Extract technology keywords for skills
        tech_keywords = [
            'python', 'javascript', 'react', 'node.js', 'java', 'c++', 'sql',
            'aws', 'docker', 'kubernetes', 'machine learning', 'data science',
            'frontend', 'backend', 'full stack', 'devops', 'cloud', 'api',
            'typescript', 'angular', 'vue', 'spring', 'django', 'flask'
        ]
        found_tech = [keyword for keyword in tech_keywords if keyword in job_description.lower()]
        print(f"🔍 Bullhorn Query Builder: Found tech keywords: {found_tech}")
        if found_tech:
            skills_query = ' OR '.join([f'skills:"{keyword}"' for keyword in found_tech[:5]])
            query_parts.append(f"({skills_query})")
        
        # Add location filters if provided
        if filters and 'location' in filters:
            location = filters['location']
            query_parts.append(f'address.city:"{location}" OR address.state:"{location}"')
            print(f"🔍 Bullhorn Query Builder: Added location filter: {location}")
        
        # Add company filters if provided
        if filters and 'company' in filters:
            company = filters['company']
            query_parts.append(f'companyName:"{company}"')
            print(f"🔍 Bullhorn Query Builder: Added company filter: {company}")
        
        # Add experience level filters
        if 'senior' in job_description.lower() or 'lead' in job_description.lower():
            query_parts.append('title:"senior" OR title:"lead" OR title:"principal"')
            print(f"🔍 Bullhorn Query Builder: Added senior level filter")
        elif 'junior' in job_description.lower() or 'entry' in job_description.lower():
            query_parts.append('title:"junior" OR title:"entry" OR title:"associate"')
            print(f"🔍 Bullhorn Query Builder: Added junior level filter")
        
        # Combine query parts
        if query_parts:
            final_query = ' AND '.join(query_parts)
            print(f"🔍 Bullhorn Query Builder: Final query: '{final_query}'")
            return final_query
        else:
            # Fallback to basic search
            fallback_query = f'firstName:"*" OR lastName:"*"'
            print(f"🔍 Bullhorn Query Builder: Using fallback query: '{fallback_query}'")
            return fallback_query
    
    def _parse_bullhorn_results(self, data: Dict, job_description: str) -> List[ProfileResult]:
        """Parse Bullhorn API response according to official format"""
        print(f"🔍 Bullhorn Parser: Starting to parse response data")
        print(f"🔍 Bullhorn Parser: Data type: {type(data)}")
        print(f"🔍 Bullhorn Parser: Data keys: {list(data.keys()) if isinstance(data, dict) else 'Not a dict'}")
        
        results = []
        
        # Bullhorn search returns data in 'data' field
        candidates = data.get('data', [])
        print(f"🔍 Bullhorn Parser: Found {len(candidates)} candidates to parse")
        
        for i, candidate in enumerate(candidates):
            print(f"🔍 Bullhorn Parser: Processing candidate {i+1}/{len(candidates)}")
            print(f"🔍 Bullhorn Parser: Candidate keys: {list(candidate.keys()) if isinstance(candidate, dict) else 'Not a dict'}")
            try:
                # Extract basic information from Bullhorn candidate structure
                candidate_id = str(candidate.get('id', ''))
                first_name = candidate.get('firstName', '')
                last_name = candidate.get('lastName', '')
                name = f"{first_name} {last_name}".strip()
                title = candidate.get('title', '')
                company = candidate.get('companyName', '')
                
                # Extract location information
                address = candidate.get('address', {})
                city = address.get('city', '') if address else ''
                state = address.get('state', '') if address else ''
                location = f"{city}, {state}".strip(', ')
                
                print(f"🔍 Bullhorn Parser: Candidate {i+1} - Name: '{name}', Title: '{title}', Company: '{company}', Location: '{location}'")
                
                # Extract skills
                skills = self._extract_bullhorn_skills(candidate)
                print(f"🔍 Bullhorn Parser: Candidate {i+1} - Skills: {skills}")
                
                # Extract experience information
                experience = self._calculate_bullhorn_experience(candidate)
                print(f"🔍 Bullhorn Parser: Candidate {i+1} - Experience: '{experience}'")
                
                # Extract education
                education = self._extract_bullhorn_education(candidate)
                print(f"🔍 Bullhorn Parser: Candidate {i+1} - Education: '{education}'")
                
                # Calculate match score
                match_score = self._calculate_bullhorn_match_score(candidate, job_description)
                print(f"🔍 Bullhorn Parser: Candidate {i+1} - Match Score: {match_score}")
                
                # Extract additional information
                profile_url = f"https://bullhorn.com/candidate/{candidate_id}"  # Bullhorn internal URL
                summary = candidate.get('summary', '')
                last_active = candidate.get('dateLastModified', '')
                email = candidate.get('email', '')
                phone = candidate.get('phone', '')
                
                print(f"🔍 Bullhorn Parser: Candidate {i+1} - Profile URL: '{profile_url}', Summary: '{summary[:50]}...'")
                
                result = ProfileResult(
                    id=candidate_id,
                    name=name,
                    title=title,
                    company=company,
                    location=location,
                    experience=experience,
                    skills=skills,
                    education=education,
                    profile_url=profile_url,
                    match_score=match_score,
                    portal='bullhorn',
                    summary=summary,
                    last_active=last_active,
                    profile_image=None  # Bullhorn doesn't provide profile images in search results
                )
                results.append(result)
                print(f"🔍 Bullhorn Parser: Candidate {i+1} - Successfully created ProfileResult")
            except Exception as e:
                print(f"🔍 Bullhorn Parser: Error parsing candidate {i+1}: {e}")
                import traceback
                print(f"🔍 Bullhorn Parser: Traceback: {traceback.format_exc()}")
                continue
        
        return results
    
    def _extract_bullhorn_skills(self, candidate: Dict) -> List[str]:
        """Extract skills from Bullhorn candidate data"""
        skills = []
        
        # Extract from skills field (if available)
        skills_data = candidate.get('skills', [])
        if isinstance(skills_data, list):
            skills.extend(skills_data[:10])  # Limit to 10 skills
        elif isinstance(skills_data, str):
            # If skills is a string, split by common delimiters
            skills.extend([s.strip() for s in skills_data.split(',') if s.strip()][:10])
        
        # Extract from summary field
        summary = candidate.get('summary', '')
        if summary:
            tech_keywords = [
                'python', 'javascript', 'java', 'react', 'node.js', 'aws', 'docker', 'kubernetes',
                'typescript', 'angular', 'vue', 'spring', 'django', 'flask', 'sql', 'mongodb',
                'postgresql', 'redis', 'elasticsearch', 'graphql', 'microservices'
            ]
            summary_lower = summary.lower()
            for keyword in tech_keywords:
                if keyword in summary_lower and keyword not in skills:
                    skills.append(keyword)
        
        return skills[:10]  # Limit to 10 skills
    
    def _calculate_bullhorn_experience(self, candidate: Dict) -> str:
        """Calculate experience from Bullhorn candidate data"""
        # Bullhorn doesn't provide direct experience years in search results
        # We can estimate based on title keywords
        title = candidate.get('title', '').lower()
        
        if any(keyword in title for keyword in ['senior', 'lead', 'principal', 'architect']):
            return "5+ years"
        elif any(keyword in title for keyword in ['mid', 'intermediate', 'experienced']):
            return "3-5 years"
        elif any(keyword in title for keyword in ['junior', 'entry', 'associate', 'trainee']):
            return "0-2 years"
        else:
            return "2-5 years"  # Default estimate
    
    def _extract_bullhorn_education(self, candidate: Dict) -> str:
        """Extract education from Bullhorn candidate data"""
        # Bullhorn search results don't include education details
        # This would require additional API calls to get full candidate details
        return "Not specified"
    
    def _calculate_bullhorn_match_score(self, candidate: Dict, job_description: str) -> float:
        """Calculate match score for Bullhorn candidate"""
        score = 0.0
        job_lower = job_description.lower()
        
        # Title match (30% weight)
        title = candidate.get('title', '').lower()
        if title:
            title_keywords = ['engineer', 'developer', 'manager', 'analyst', 'specialist', 'lead', 'senior']
            for keyword in title_keywords:
                if keyword in job_lower and keyword in title:
                    score += 30
                    break
        
        # Skills match (40% weight)
        skills = self._extract_bullhorn_skills(candidate)
        if skills:
            person_skills = [skill.lower() for skill in skills]
            job_skills = [
                'python', 'javascript', 'react', 'node.js', 'java', 'aws', 'docker', 'kubernetes',
                'typescript', 'angular', 'vue', 'spring', 'django', 'flask', 'sql', 'mongodb'
            ]
            matches = len(set(person_skills) & set(job_skills))
            if matches > 0:
                score += min(40, matches * 8)  # 8 points per skill match, max 40
        
        # Summary match (20% weight)
        summary = candidate.get('summary', '').lower()
        if summary:
            job_words = job_lower.split()
            summary_words = summary.split()
            common_words = len(set(job_words) & set(summary_words))
            if common_words > 0:
                score += min(20, common_words * 2)  # 2 points per common word, max 20
        
        # Location match (10% weight) - if location is specified in job description
        location_keywords = ['remote', 'hybrid', 'onsite', 'san francisco', 'new york', 'seattle', 'austin']
        job_has_location = any(keyword in job_lower for keyword in location_keywords)
        if job_has_location:
            score += 10
        
        return min(score, 100.0)



class PearchAIAPI(RecruitmentPortalAPI):
    """Pearch.ai API integration"""
    
    def search_profiles(self, job_description: str, filters: Optional[Dict] = None) -> List[ProfileResult]:
        """Search Pearch.ai profiles using natural language queries"""
        try:
            # Pearch.ai API endpoint
            url = f"{self.base_url}/v2/search"
            print(f"🔍 Pearch.ai API: Starting search with URL: {url}")
            
            # Build natural language query from job description
            search_query = self._build_pearch_query(job_description, filters)
            print(f"🔍 Pearch.ai API: Generated query: '{search_query}'")
            
            # Build request payload
            payload = {
                "query": search_query,
                "type": "fast",  # Use pro search for highest quality
                "insights": False,
                "profile_scoring": False,
                "limit": 2
            }
            
            # Add custom filters if provided
            if filters:
                custom_filters = {}
                if 'location' in filters:
                    custom_filters['location'] = filters['location']
                if 'company' in filters:
                    custom_filters['company'] = filters['company']
                if 'title' in filters:
                    custom_filters['title'] = filters['title']
                if 'experience_years' in filters:
                    custom_filters['experience_years'] = filters['experience_years']
                if 'education' in filters:
                    custom_filters['education'] = filters['education']
                if 'skills' in filters:
                    custom_filters['skills'] = filters['skills']
                
                if custom_filters:
                    payload['custom_filters'] = custom_filters
                    print(f"🔍 Pearch.ai API: Custom filters: {custom_filters}")
            
            print(f"🔍 Pearch.ai API: Request payload: {payload}")
            print(f"🔍 Pearch.ai API: Headers: {self.headers}")
            
            # Make the API request
            print(f"🔍 Pearch.ai API: Making POST request to {url}")
            response = requests.post(url, headers=self.headers, json=payload, timeout=60)
            
            print(f"🔍 Pearch.ai API: Response status code: {response.status_code}")
            print(f"🔍 Pearch.ai API: Response headers: {dict(response.headers)}")
            
            # Check if request was successful
            if response.status_code != 200:
                print(f"🔍 Pearch.ai API: Error response body: {response.text}")
                response.raise_for_status()
            
            # Parse response
            data = response.json()
            print(f"🔍 Pearch.ai API: Response data keys: {list(data.keys()) if isinstance(data, dict) else 'Not a dict'}")
            print(f"🔍 Pearch.ai API: Full response: {data}")
            
            # Check for profiles in response - Pearch.ai uses 'search_results' not 'profiles'
            search_results = data.get('search_results', [])
            print(f"🔍 Pearch.ai API: Found {len(search_results)} search results in response")
            
            if not search_results:
                print(f"🔍 Pearch.ai API: No search results found in response")
                print(f"🔍 Pearch.ai API: Response structure: {data}")
                return []
            
            # Extract profiles from search_results
            profiles = []
            for result in search_results:
                if 'profile' in result:
                    profiles.append(result['profile'])
            
            print(f"🔍 Pearch.ai API: Extracted {len(profiles)} profiles from search results")
            
            # Parse and return results - pass the extracted profiles
            results = self._parse_pearch_results({'profiles': profiles}, job_description)
            print(f"🔍 Pearch.ai API: Parsed {len(results)} results successfully")
            return results
            
        except requests.exceptions.RequestException as e:
            print(f"🔍 Pearch.ai API: Request error: {e}")
            print(f"🔍 Pearch.ai API: Request details - URL: {url}, Headers: {self.headers}")
            return []
        except Exception as e:
            print(f"🔍 Pearch.ai API: General error: {e}")
            print(f"🔍 Pearch.ai API: Error type: {type(e).__name__}")
            import traceback
            print(f"🔍 Pearch.ai API: Traceback: {traceback.format_exc()}")
            return []
    
    def _build_pearch_query(self, job_description: str, filters: Optional[Dict] = None) -> str:
        """Build natural language query for Pearch.ai"""
        print(f"🔍 Pearch.ai Query Builder: Input job description: '{job_description[:100]}...'")
        
        # Extract key information from job description
        query_parts = []
        
        # Extract job title keywords
        title_keywords = ['engineer', 'developer', 'manager', 'analyst', 'specialist', 'lead', 'senior', 'junior', 'architect']
        found_titles = [keyword for keyword in title_keywords if keyword in job_description.lower()]
        print(f"🔍 Pearch.ai Query Builder: Found title keywords: {found_titles}")
        if found_titles:
            query_parts.append(f"{' '.join(found_titles[:3])}")
        
        # Extract technology keywords
        tech_keywords = [
            'python', 'javascript', 'react', 'node.js', 'java', 'c++', 'sql',
            'aws', 'docker', 'kubernetes', 'machine learning', 'data science',
            'frontend', 'backend', 'full stack', 'devops', 'cloud', 'api',
            'typescript', 'angular', 'vue', 'spring', 'django', 'flask'
        ]
        found_tech = [keyword for keyword in tech_keywords if keyword in job_description.lower()]
        print(f"🔍 Pearch.ai Query Builder: Found tech keywords: {found_tech}")
        if found_tech:
            query_parts.append(f"with {', '.join(found_tech[:5])} experience")
        
        # Extract location preferences
        location_keywords = ['remote', 'hybrid', 'onsite', 'san francisco', 'new york', 'seattle', 'austin', 'california', 'texas']
        found_locations = [keyword for keyword in location_keywords if keyword in job_description.lower()]
        print(f"🔍 Pearch.ai Query Builder: Found location keywords: {found_locations}")
        if found_locations:
            query_parts.append(f"in {', '.join(found_locations[:2])}")
        
        # Add experience requirements
        if 'senior' in job_description.lower() or 'lead' in job_description.lower():
            query_parts.append("with 5+ years experience")
            print(f"🔍 Pearch.ai Query Builder: Added senior experience requirement")
        elif 'junior' in job_description.lower() or 'entry' in job_description.lower():
            query_parts.append("with 1-3 years experience")
            print(f"🔍 Pearch.ai Query Builder: Added junior experience requirement")
        else:
            query_parts.append("with 2+ years experience")
            print(f"🔍 Pearch.ai Query Builder: Added default experience requirement")
        
        # Add education requirements
        if 'degree' in job_description.lower() or 'bachelor' in job_description.lower() or 'master' in job_description.lower():
            query_parts.append("with BS degree or higher")
            print(f"🔍 Pearch.ai Query Builder: Added education requirement")
        
        # Combine into natural language query
        if query_parts:
            final_query = f"Find {', '.join(query_parts)}"
            print(f"🔍 Pearch.ai Query Builder: Final query: '{final_query}'")
            return final_query
        else:
            fallback_query = f"Find professionals for: {job_description[:100]}"
            print(f"🔍 Pearch.ai Query Builder: Using fallback query: '{fallback_query}'")
            return fallback_query
    
    def _parse_pearch_results(self, data: Dict, job_description: str) -> List[ProfileResult]:
        """Parse Pearch.ai API response"""
        print(f"🔍 Pearch.ai Parser: Starting to parse response data")
        print(f"🔍 Pearch.ai Parser: Data type: {type(data)}")
        print(f"🔍 Pearch.ai Parser: Data keys: {list(data.keys()) if isinstance(data, dict) else 'Not a dict'}")
        
        results = []
        
        profiles = data.get('profiles', [])
        print(f"🔍 Pearch.ai Parser: Found {len(profiles)} profiles to parse")
        
        for i, profile in enumerate(profiles):
            print(f"🔍 Pearch.ai Parser: Processing profile {i+1}/{len(profiles)}")
            print(f"🔍 Pearch.ai Parser: Profile keys: {list(profile.keys()) if isinstance(profile, dict) else 'Not a dict'}")
            try:
                # Extract basic information from Pearch.ai profile structure
                name = f"{profile.get('first_name', '')} {profile.get('last_name', '')}".strip()
                title = profile.get('title', '')
                
                # Get current company from experiences
                company = ''
                experiences = profile.get('experiences', [])
                if experiences and len(experiences) > 0:
                    current_exp = experiences[0]
                    if current_exp.get('is_current_experience', False):
                        company = current_exp.get('company', '')
                
                location = profile.get('location', '')
                
                print(f"🔍 Pearch.ai Parser: Profile {i+1} - Name: '{name}', Title: '{title}', Company: '{company}', Location: '{location}'")
                
                # Extract experience information
                experience = self._calculate_pearch_experience(profile)
                print(f"🔍 Pearch.ai Parser: Profile {i+1} - Experience: '{experience}'")
                
                # Extract skills
                skills = self._extract_pearch_skills(profile)
                print(f"🔍 Pearch.ai Parser: Profile {i+1} - Skills: {skills}")
                
                # Extract education
                education = self._extract_pearch_education(profile)
                print(f"🔍 Pearch.ai Parser: Profile {i+1} - Education: '{education}'")
                
                # Calculate match score
                match_score = self._calculate_pearch_match_score(profile, job_description)
                print(f"🔍 Pearch.ai Parser: Profile {i+1} - Match Score: {match_score}")
                
                # Extract profile information
                profile_url = f"https://www.linkedin.com/in/{profile.get('linkedin_slug', '')}" if profile.get('linkedin_slug') else ''
                summary = profile.get('summary', '')
                last_active = profile.get('updated_date', '')
                profile_image = profile.get('picture_url', '')
                
                print(f"🔍 Pearch.ai Parser: Profile {i+1} - Profile URL: '{profile_url}', Summary: '{summary[:50]}...'")
                
                result = ProfileResult(
                    id=profile.get('docid', ''),
                    name=name,
                    title=title,
                    company=company,
                    location=location,
                    experience=experience,
                    skills=skills,
                    education=education,
                    profile_url=profile_url,
                    match_score=match_score,
                    portal='pearchai',
                    summary=summary,
                    last_active=last_active,
                    profile_image=profile_image
                )
                results.append(result)
                print(f"🔍 Pearch.ai Parser: Profile {i+1} - Successfully created ProfileResult")
            except Exception as e:
                print(f"🔍 Pearch.ai Parser: Error parsing profile {i+1}: {e}")
                import traceback
                print(f"🔍 Pearch.ai Parser: Traceback: {traceback.format_exc()}")
                continue
        
        return results
    
    def _calculate_pearch_experience(self, profile: Dict) -> str:
        """Calculate experience from Pearch.ai data"""
        # Pearch.ai provides total_experience_years directly
        total_years = profile.get('total_experience_years', 0)
        if total_years:
            return f"{total_years} years"
        
        # Fallback to calculating from experiences
        experience_list = profile.get('experiences', [])
        if not experience_list:
            return "0 years"
        
        # Calculate total years of experience from experiences
        total_years = 0
        for exp in experience_list:
            duration_years = exp.get('duration_years', 0)
            if duration_years:
                total_years += duration_years
        
        return f"{total_years} years" if total_years > 0 else "0 years"
    
    def _extract_pearch_skills(self, profile: Dict) -> List[str]:
        """Extract skills from Pearch.ai data"""
        skills = []
        
        # Extract from expertise field (Pearch.ai specific)
        expertise = profile.get('expertise', [])
        if expertise:
            skills.extend(expertise[:10])  # Limit to 10 skills
        
        # Extract from experience summaries
        experience_list = profile.get('experiences', [])
        for exp in experience_list:
            if exp.get('experience_summary'):
                summary_lower = exp['experience_summary'].lower()
                tech_keywords = [
                    'python', 'javascript', 'java', 'react', 'node.js', 'aws', 'docker', 'kubernetes',
                    'typescript', 'angular', 'vue', 'spring', 'django', 'flask', 'sql', 'mongodb',
                    'postgresql', 'redis', 'elasticsearch', 'graphql', 'microservices'
                ]
                for keyword in tech_keywords:
                    if keyword in summary_lower and keyword not in skills:
                        skills.append(keyword)
        
        return skills[:10]  # Limit to 10 skills
    
    def _extract_pearch_education(self, profile: Dict) -> str:
        """Extract education from Pearch.ai data"""
        education_list = profile.get('educations', [])
        if not education_list:
            return "Not specified"
        
        # Get the most recent education
        latest_education = education_list[0]
        major = latest_education.get('major', '')
        campus = latest_education.get('campus', '')
        
        return f"{major} {campus}".strip() or "Not specified"
    
    def _calculate_pearch_match_score(self, profile: Dict, job_description: str) -> float:
        """Calculate match score for Pearch.ai profile"""
        score = 0.0
        job_lower = job_description.lower()
        
        # Title match (30% weight)
        title = profile.get('title', '').lower()
        if title:
            title_keywords = ['engineer', 'developer', 'manager', 'analyst', 'specialist', 'lead', 'senior']
            for keyword in title_keywords:
                if keyword in job_lower and keyword in title:
                    score += 30
                    break
        
        # Skills match (40% weight) - use expertise field
        expertise = profile.get('expertise', [])
        if expertise:
            person_skills = [skill.lower() for skill in expertise]
            job_skills = [
                'python', 'javascript', 'react', 'node.js', 'java', 'aws', 'docker', 'kubernetes',
                'typescript', 'angular', 'vue', 'spring', 'django', 'flask', 'sql', 'mongodb'
            ]
            matches = len(set(person_skills) & set(job_skills))
            if matches > 0:
                score += min(40, matches * 8)  # 8 points per skill match, max 40
        
        # Experience match (20% weight) - use total_experience_years
        total_years = profile.get('total_experience_years', 0)
        if total_years >= 5:
            score += 20
        elif total_years >= 3:
            score += 15
        elif total_years >= 1:
            score += 10
        
        # Education match (10% weight)
        if profile.get('educations'):
            score += 10
        
        return min(score, 100.0)

class CladoAPI(RecruitmentPortalAPI):
    """Clado.ai API integration"""
    
    def search_profiles(self, job_description: str, filters: Optional[Dict] = None) -> List[ProfileResult]:
        """Search Clado.ai profiles using natural language queries"""
        try:
            # Clado.ai API endpoint
            url = f"{self.base_url}/api/search"
            print(f"🔍 Clado.ai API: Starting search with URL: {url}")
            
            # Build natural language query from job description
            search_query = self._build_clado_query(job_description, filters)
            print(f"🔍 Clado.ai API: Generated query: '{search_query}'")
            
            # Build request parameters
            params = {
                "query": search_query,
                "limit": 2,
                "advanced_filtering": False  # Enable AI agent-based filtering for higher quality
            }
            
            # Add filters if provided
            if filters:
                if 'companies' in filters:
                    params['companies'] = filters['companies']
                if 'schools' in filters:
                    params['schools'] = filters['schools']
            
            print(f"🔍 Clado.ai API: Request params: {params}")
            print(f"🔍 Clado.ai API: Headers: {self.headers}")
            
            # Make the API request
            print(f"🔍 Clado.ai API: Making GET request to {url}")
            response = requests.get(url, headers=self.headers, params=params, timeout=60)
            
            print(f"🔍 Clado.ai API: Response status code: {response.status_code}")
            print(f"🔍 Clado.ai API: Response headers: {dict(response.headers)}")
            
            # Check if request was successful
            if response.status_code != 200:
                print(f"🔍 Clado.ai API: Error response body: {response.text}")
                response.raise_for_status()
            
            # Parse response
            data = response.json()
            print(f"🔍 Clado.ai API: Response data keys: {list(data.keys()) if isinstance(data, dict) else 'Not a dict'}")
            print(f"🔍 Clado.ai API: Full response: {data}")
            
            # Check for results in response
            results = data.get('results', [])
            print(f"🔍 Clado.ai API: Found {len(results)} results in response")
            
            if not results:
                print(f"🔍 Clado.ai API: No results found in response")
                print(f"🔍 Clado.ai API: Response structure: {data}")
                return []
            
            # Parse and return results
            parsed_results = self._parse_clado_results(data, job_description)
            print(f"🔍 Clado.ai API: Parsed {len(parsed_results)} results successfully")
            return parsed_results
            
        except requests.exceptions.RequestException as e:
            print(f"🔍 Clado.ai API: Request error: {e}")
            print(f"🔍 Clado.ai API: Request details - URL: {url}, Headers: {self.headers}")
            return []
        except Exception as e:
            print(f"🔍 Clado.ai API: General error: {e}")
            print(f"🔍 Clado.ai API: Error type: {type(e).__name__}")
            import traceback
            print(f"🔍 Clado.ai API: Traceback: {traceback.format_exc()}")
            return []
    
    def _build_clado_query(self, job_description: str, filters: Optional[Dict] = None) -> str:
        """Build natural language query for Clado.ai"""
        print(f"🔍 Clado.ai Query Builder: Input job description: '{job_description[:100]}...'")
        
        # Extract key information from job description
        query_parts = []
        
        # Extract job title keywords
        title_keywords = ['engineer', 'developer', 'manager', 'analyst', 'specialist', 'lead', 'senior', 'junior', 'architect', 'director']
        found_titles = [keyword for keyword in title_keywords if keyword in job_description.lower()]
        print(f"🔍 Clado.ai Query Builder: Found title keywords: {found_titles}")
        if found_titles:
            query_parts.append(f"{' '.join(found_titles[:3])}")
        
        # Extract technology keywords
        tech_keywords = [
            'python', 'javascript', 'react', 'node.js', 'java', 'c++', 'sql',
            'aws', 'docker', 'kubernetes', 'machine learning', 'data science',
            'frontend', 'backend', 'full stack', 'devops', 'cloud', 'api',
            'typescript', 'angular', 'vue', 'spring', 'django', 'flask'
        ]
        found_tech = [keyword for keyword in tech_keywords if keyword in job_description.lower()]
        print(f"🔍 Clado.ai Query Builder: Found tech keywords: {found_tech}")
        if found_tech:
            query_parts.append(f"with {', '.join(found_tech[:5])} experience")
        
        # Extract location preferences
        location_keywords = ['remote', 'hybrid', 'onsite', 'san francisco', 'new york', 'seattle', 'austin', 'california', 'texas']
        found_locations = [keyword for keyword in location_keywords if keyword in job_description.lower()]
        print(f"🔍 Clado.ai Query Builder: Found location keywords: {found_locations}")
        if found_locations:
            query_parts.append(f"in {', '.join(found_locations[:2])}")
        
        # Add experience requirements
        if 'senior' in job_description.lower() or 'lead' in job_description.lower():
            query_parts.append("with 5+ years experience")
            print(f"🔍 Clado.ai Query Builder: Added senior experience requirement")
        elif 'junior' in job_description.lower() or 'entry' in job_description.lower():
            query_parts.append("with 1-3 years experience")
            print(f"🔍 Clado.ai Query Builder: Added junior experience requirement")
        else:
            query_parts.append("with 2+ years experience")
            print(f"🔍 Clado.ai Query Builder: Added default experience requirement")
        
        # Add education requirements
        if 'degree' in job_description.lower() or 'bachelor' in job_description.lower() or 'master' in job_description.lower():
            query_parts.append("with BS degree or higher")
            print(f"🔍 Clado.ai Query Builder: Added education requirement")
        
        # Combine into natural language query
        if query_parts:
            final_query = f"Find {', '.join(query_parts)}"
            print(f"🔍 Clado.ai Query Builder: Final query: '{final_query}'")
            return final_query
        else:
            fallback_query = f"Find professionals for: {job_description[:100]}"
            print(f"🔍 Clado.ai Query Builder: Using fallback query: '{fallback_query}'")
            return fallback_query
    
    def _parse_clado_results(self, data: Dict, job_description: str) -> List[ProfileResult]:
        """Parse Clado.ai API response"""
        print(f"🔍 Clado.ai Parser: Starting to parse response data")
        print(f"🔍 Clado.ai Parser: Data type: {type(data)}")
        print(f"🔍 Clado.ai Parser: Data keys: {list(data.keys()) if isinstance(data, dict) else 'Not a dict'}")
        
        results = []
        
        profiles = data.get('results', [])
        print(f"🔍 Clado.ai Parser: Found {len(profiles)} profiles to parse")
        
        for i, profile_data in enumerate(profiles):
            print(f"🔍 Clado.ai Parser: Processing profile {i+1}/{len(profiles)}")
            print(f"🔍 Clado.ai Parser: Profile keys: {list(profile_data.keys()) if isinstance(profile_data, dict) else 'Not a dict'}")
            try:
                # Extract profile information from Clado.ai structure
                profile = profile_data.get('profile', {})
                experience_list = profile_data.get('experience', [])
                education_list = profile_data.get('education', [])
                
                name = profile.get('name', '')
                title = profile.get('headline', '')
                location = profile.get('location', '')
                
                # Get current company from experience
                company = ''
                if experience_list and len(experience_list) > 0:
                    current_exp = experience_list[0]
                    company = current_exp.get('company_name', '')
                
                print(f"🔍 Clado.ai Parser: Profile {i+1} - Name: '{name}', Title: '{title}', Company: '{company}', Location: '{location}'")
                
                # Extract experience information
                experience = self._calculate_clado_experience(profile, experience_list)
                print(f"🔍 Clado.ai Parser: Profile {i+1} - Experience: '{experience}'")
                
                # Extract skills
                skills = self._extract_clado_skills(profile)
                print(f"🔍 Clado.ai Parser: Profile {i+1} - Skills: {skills}")
                
                # Extract education
                education = self._extract_clado_education(education_list)
                print(f"🔍 Clado.ai Parser: Profile {i+1} - Education: '{education}'")
                
                # Calculate match score
                match_score = self._calculate_clado_match_score(profile, job_description)
                print(f"🔍 Clado.ai Parser: Profile {i+1} - Match Score: {match_score}")
                
                # Extract profile information
                profile_url = profile.get('linkedin_url', '')
                summary = profile.get('description', '')
                last_active = profile.get('updated_date', '')
                profile_image = profile.get('picture_permalink', '')
                
                print(f"🔍 Clado.ai Parser: Profile {i+1} - Profile URL: '{profile_url}', Summary: '{summary[:50]}...'")
                
                result = ProfileResult(
                    id=profile.get('id', ''),
                    name=name,
                    title=title,
                    company=company,
                    location=location,
                    experience=experience,
                    skills=skills,
                    education=education,
                    profile_url=profile_url,
                    match_score=match_score,
                    portal='clado',
                    summary=summary,
                    last_active=last_active,
                    profile_image=profile_image
                )
                results.append(result)
                print(f"🔍 Clado.ai Parser: Profile {i+1} - Successfully created ProfileResult")
            except Exception as e:
                print(f"🔍 Clado.ai Parser: Error parsing profile {i+1}: {e}")
                import traceback
                print(f"🔍 Clado.ai Parser: Traceback: {traceback.format_exc()}")
                continue
        
        return results
    
    def _calculate_clado_experience(self, profile: Dict, experience_list: List[Dict]) -> str:
        """Calculate experience from Clado.ai data"""
        # Clado.ai provides total_experience_duration_months directly
        total_months = profile.get('total_experience_duration_months', 0)
        if total_months:
            years = total_months / 12
            return f"{years:.1f} years"
        
        # Fallback to calculating from experiences
        if not experience_list:
            return "0 years"
        
        # Calculate total years of experience from experiences
        total_years = 0
        for exp in experience_list:
            start_date = exp.get('start_date')
            end_date = exp.get('end_date')
            
            if start_date:
                try:
                    from datetime import datetime
                    start_dt = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
                    if end_date and end_date != "1970-01-01T00:00:00":
                        end_dt = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
                    else:
                        end_dt = datetime.now()
                    
                    duration = (end_dt - start_dt).days / 365.25
                    total_years += max(0, duration)
                except (ValueError, TypeError):
                    continue
        
        return f"{total_years:.1f} years" if total_years > 0 else "0 years"
    
    def _extract_clado_skills(self, profile: Dict) -> List[str]:
        """Extract skills from Clado.ai data"""
        skills = []
        
        # Extract from skills field
        profile_skills = profile.get('skills', [])
        if profile_skills:
            skills.extend(profile_skills[:10])  # Limit to 10 skills
        
        return skills[:10]  # Limit to 10 skills
    
    def _extract_clado_education(self, education_list: List[Dict]) -> str:
        """Extract education from Clado.ai data"""
        if not education_list:
            return "Not specified"
        
        # Get the most recent education
        latest_education = education_list[0]
        degree = latest_education.get('degree', '')
        field = latest_education.get('field_of_study', '')
        school = latest_education.get('school_name', '')
        
        return f"{degree} {field} {school}".strip() or "Not specified"
    
    def _calculate_clado_match_score(self, profile: Dict, job_description: str) -> float:
        """Calculate match score for Clado.ai profile"""
        score = 0.0
        job_lower = job_description.lower()
        
        # Title match (30% weight)
        title = profile.get('headline', '').lower()
        if title:
            title_keywords = ['engineer', 'developer', 'manager', 'analyst', 'specialist', 'lead', 'senior']
            for keyword in title_keywords:
                if keyword in job_lower and keyword in title:
                    score += 30
                    break
        
        # Skills match (40% weight)
        skills = profile.get('skills', [])
        if skills:
            person_skills = [skill.lower() for skill in skills]
            job_skills = [
                'python', 'javascript', 'react', 'node.js', 'java', 'aws', 'docker', 'kubernetes',
                'typescript', 'angular', 'vue', 'spring', 'django', 'flask', 'sql', 'mongodb'
            ]
            matches = len(set(person_skills) & set(job_skills))
            if matches > 0:
                score += min(40, matches * 8)  # 8 points per skill match, max 40
        
        # Experience match (20% weight) - use total_experience_duration_months
        total_months = profile.get('total_experience_duration_months', 0)
        if total_months >= 60:  # 5+ years
            score += 20
        elif total_months >= 36:  # 3+ years
            score += 15
        elif total_months >= 12:  # 1+ years
            score += 10
        
        # Education match (10% weight)
        if profile.get('education'):
            score += 10
        
        return min(score, 100.0)

class RecruitmentPortalManager:
    """Manages multiple recruitment portal integrations"""
    
    def __init__(self):
        self.portals = {}
        self._initialize_portals()
    
    def _initialize_portals(self):
        """Initialize portal configurations"""
        # Bullhorn API
        bullhorn_key = os.getenv('BULLHORN_API_KEY')
        if bullhorn_key:
            print(f"🔍 Bullhorn Initialization: Checking for API key...")
            print(f"🔍 Bullhorn Initialization: API key found: {bullhorn_key[:10]}...")
            self.portals['bullhorn'] = BullhornAPI(
                api_key=bullhorn_key,
                base_url='https://rest.bullhornstaffing.com/rest-services'  # Will be updated after authentication
            )
            print(f"🔍 Bullhorn Initialization: Successfully initialized BullhornAPI")
        else:
            print("🔍 Bullhorn Initialization: API key not found in environment variables")
            print("🔍 Bullhorn Initialization: Available env vars: ", [k for k in os.environ.keys() if 'BULLHORN' in k.upper()])
        
        
        # Pearch.ai API
        pearch_key = os.getenv('PEARCH_AI_API_KEY')
        print(f"🔍 Pearch.ai Initialization: Checking for API key...")
        if pearch_key:
            print(f"🔍 Pearch.ai Initialization: API key found: {pearch_key[:10]}...")  # Show first 10 chars for debugging
            print(f"🔍 Pearch.ai Initialization: Full API key length: {len(pearch_key)}")
            self.portals['pearchai'] = PearchAIAPI(
                api_key=pearch_key,
                base_url='https://api.pearch.ai'
            )
            print(f"🔍 Pearch.ai Initialization: Successfully initialized PearchAIAPI")
        else:
            print("🔍 Pearch.ai Initialization: API key not found in environment variables")
            print("🔍 Pearch.ai Initialization: Available env vars: ", [k for k in os.environ.keys() if 'PEARCH' in k.upper()])
        
        # Clado.ai API
        clado_key = os.getenv('CLADO_API_KEY')
        print(f"🔍 Clado.ai Initialization: Checking for API key...")
        if clado_key:
            print(f"🔍 Clado.ai Initialization: API key found: {clado_key[:10]}...")  # Show first 10 chars for debugging
            print(f"🔍 Clado.ai Initialization: Full API key length: {len(clado_key)}")
            self.portals['clado'] = CladoAPI(
                api_key=clado_key,
                base_url='https://search.clado.ai'
            )
            print(f"🔍 Clado.ai Initialization: Successfully initialized CladoAPI")
        else:
            print("🔍 Clado.ai Initialization: API key not found in environment variables")
            print("🔍 Clado.ai Initialization: Available env vars: ", [k for k in os.environ.keys() if 'CLADO' in k.upper()])
    
    def search_all_portals(self, job_description: str, portal_ids: List[str], filters: Optional[Dict] = None) -> List[ProfileResult]:
        """Search across multiple portals"""
        print(f"🔍 Portal Manager: Starting search across {len(portal_ids)} portals: {portal_ids}")
        print(f"🔍 Portal Manager: Available portals: {list(self.portals.keys())}")
        
        all_results = []
        
        for portal_id in portal_ids:
            print(f"🔍 Portal Manager: Processing portal: {portal_id}")
            if portal_id in self.portals:
                print(f"🔍 Portal Manager: Portal {portal_id} is available, calling search_profiles...")
                try:
                    portal = self.portals[portal_id]
                    results = portal.search_profiles(job_description, filters)
                    print(f"🔍 Portal Manager: Portal {portal_id} returned {len(results)} results")
                    all_results.extend(results)
                except Exception as e:
                    print(f"🔍 Portal Manager: Error searching {portal_id}: {e}")
                    import traceback
                    print(f"🔍 Portal Manager: Traceback: {traceback.format_exc()}")
                    continue
            else:
                print(f"🔍 Portal Manager: Portal {portal_id} is not available")
        
        print(f"🔍 Portal Manager: Total results collected: {len(all_results)}")
        
        # Sort by match score
        all_results.sort(key=lambda x: x.match_score, reverse=True)
        
        print(f"🔍 Portal Manager: Returning {len(all_results)} sorted results")
        return all_results
    
    def get_available_portals(self) -> List[Dict]:
        """Get list of available portals"""
        return [
            {
                'id': 'bullhorn',
                'name': 'Bullhorn',
                'description': 'Staffing and recruiting software',
                'is_available': 'bullhorn' in self.portals
            },
            {
                'id': 'pearchai',
                'name': 'Pearch.ai',
                'description': 'AI-powered people search with natural language queries',
                'is_available': 'pearchai' in self.portals
            },
            {
                'id': 'clado',
                'name': 'Clado.ai',
                'description': 'LinkedIn profile search with AI-powered relevance matching',
                'is_available': 'clado' in self.portals
            }
        ]

# Global instance
portal_manager = RecruitmentPortalManager()
