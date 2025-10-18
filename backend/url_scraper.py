"""
URL Scraping Module
Handles web scraping and profile extraction
"""
import requests
from bs4 import BeautifulSoup
from typing import Optional, Dict
import re


def scrape_profile_url(url: str) -> Dict[str, str]:
    """
    Scrape content from a profile URL
    
    Args:
        url: URL to scrape
        
    Returns:
        Dictionary with scraped content
        
    Raises:
        Exception: If URL cannot be scraped
    """
    try:
        # Set headers to mimic a browser
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        
        # Fetch the URL
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        # Parse HTML
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Remove script and style elements
        for script in soup(["script", "style", "nav", "footer", "header"]):
            script.decompose()
        
        # Get text content
        text = soup.get_text()
        
        # Clean up text
        lines = (line.strip() for line in text.splitlines())
        chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
        text = '\n'.join(chunk for chunk in chunks if chunk)
        
        # Try to extract title
        title = soup.find('title')
        title_text = title.string if title else "Profile"
        
        # Try to extract meta description
        meta_desc = soup.find('meta', attrs={'name': 'description'})
        description = meta_desc.get('content', '') if meta_desc else ''
        
        return {
            "url": url,
            "title": title_text,
            "description": description,
            "content": text,
            "success": True
        }
    
    except requests.exceptions.RequestException as e:
        raise Exception(f"Error fetching URL: {str(e)}")
    except Exception as e:
        raise Exception(f"Error scraping profile: {str(e)}")


def extract_linkedin_profile(url: str) -> Dict[str, str]:
    """
    Extract LinkedIn profile information
    Note: LinkedIn requires authentication for full access
    This is a basic scraper for public profiles
    
    Args:
        url: LinkedIn profile URL
        
    Returns:
        Dictionary with extracted information
    """
    try:
        result = scrape_profile_url(url)
        
        # LinkedIn-specific processing
        content = result['content']
        
        # Try to extract name (usually in the first few lines)
        lines = content.split('\n')
        name = lines[0] if lines else "LinkedIn Profile"
        
        return {
            "url": url,
            "title": f"LinkedIn Profile - {name}",
            "content": content,
            "platform": "linkedin",
            "success": True
        }
    
    except Exception as e:
        raise Exception(f"Error extracting LinkedIn profile: {str(e)}")


def extract_github_profile(url: str) -> Dict[str, str]:
    """
    Extract GitHub profile information
    
    Args:
        url: GitHub profile URL
        
    Returns:
        Dictionary with extracted information
    """
    try:
        result = scrape_profile_url(url)
        
        # GitHub-specific processing
        content = result['content']
        
        return {
            "url": url,
            "title": result['title'],
            "content": content,
            "platform": "github",
            "success": True
        }
    
    except Exception as e:
        raise Exception(f"Error extracting GitHub profile: {str(e)}")


def detect_profile_platform(url: str) -> str:
    """
    Detect the platform from URL
    
    Args:
        url: Profile URL
        
    Returns:
        Platform name (linkedin, github, or generic)
    """
    url_lower = url.lower()
    
    if 'linkedin.com' in url_lower:
        return 'linkedin'
    elif 'github.com' in url_lower:
        return 'github'
    else:
        return 'generic'


def scrape_profile_smart(url: str) -> Dict[str, str]:
    """
    Smart profile scraper that detects platform and uses appropriate method
    
    Args:
        url: Profile URL
        
    Returns:
        Dictionary with scraped content
    """
    platform = detect_profile_platform(url)
    
    try:
        if platform == 'linkedin':
            return extract_linkedin_profile(url)
        elif platform == 'github':
            return extract_github_profile(url)
        else:
            result = scrape_profile_url(url)
            result['platform'] = 'generic'
            return result
    
    except Exception as e:
        raise Exception(f"Error scraping profile from {platform}: {str(e)}")


def validate_url(url: str) -> bool:
    """
    Validate if a URL is properly formatted
    
    Args:
        url: URL to validate
        
    Returns:
        True if valid, False otherwise
    """
    url_pattern = re.compile(
        r'^https?://'  # http:// or https://
        r'(?:(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,6}\.?|'  # domain...
        r'localhost|'  # localhost...
        r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})'  # ...or ip
        r'(?::\d+)?'  # optional port
        r'(?:/?|[/?]\S+)$', re.IGNORECASE)
    
    return url_pattern.match(url) is not None




