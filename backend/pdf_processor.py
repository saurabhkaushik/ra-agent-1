"""
PDF Processing Module
Handles PDF text extraction and generation
"""
import os
from typing import Optional
from PyPDF2 import PdfReader
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch


def extract_text_from_pdf(pdf_path: str) -> str:
    """
    Extract text content from a PDF file
    
    Args:
        pdf_path: Path to the PDF file
        
    Returns:
        Extracted text content
        
    Raises:
        Exception: If PDF cannot be read
    """
    try:
        reader = PdfReader(pdf_path)
        text_content = []
        
        for page in reader.pages:
            text = page.extract_text()
            if text:
                text_content.append(text)
        
        return "\n\n".join(text_content)
    
    except Exception as e:
        raise Exception(f"Error extracting text from PDF: {str(e)}")


def create_pdf_from_text(text: str, output_path: str, title: str = "Profile") -> str:
    """
    Create a PDF file from text content
    
    Args:
        text: Text content to write to PDF
        output_path: Path where PDF should be saved
        title: Title for the PDF document
        
    Returns:
        Path to the created PDF file
        
    Raises:
        Exception: If PDF cannot be created
    """
    try:
        # Create the PDF document
        doc = SimpleDocTemplate(
            output_path,
            pagesize=letter,
            rightMargin=72,
            leftMargin=72,
            topMargin=72,
            bottomMargin=18,
        )
        
        # Container for the 'Flowable' objects
        elements = []
        
        # Define styles
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=24,
            textColor='#1a1a1a',
            spaceAfter=30,
        )
        
        body_style = ParagraphStyle(
            'CustomBody',
            parent=styles['BodyText'],
            fontSize=11,
            leading=14,
            spaceAfter=12,
        )
        
        # Add title
        elements.append(Paragraph(title, title_style))
        elements.append(Spacer(1, 0.2 * inch))
        
        # Add content - split by paragraphs
        paragraphs = text.split('\n\n')
        for para in paragraphs:
            if para.strip():
                # Clean up the text for PDF
                cleaned_text = para.strip().replace('\n', '<br/>')
                elements.append(Paragraph(cleaned_text, body_style))
                elements.append(Spacer(1, 0.1 * inch))
        
        # Build PDF
        doc.build(elements)
        
        return output_path
    
    except Exception as e:
        raise Exception(f"Error creating PDF: {str(e)}")


def validate_pdf(pdf_path: str) -> bool:
    """
    Validate if a file is a valid PDF
    
    Args:
        pdf_path: Path to the PDF file
        
    Returns:
        True if valid PDF, False otherwise
    """
    try:
        reader = PdfReader(pdf_path)
        # Try to read at least one page
        if len(reader.pages) > 0:
            return True
        return False
    except:
        return False


def get_pdf_info(pdf_path: str) -> dict:
    """
    Get information about a PDF file
    
    Args:
        pdf_path: Path to the PDF file
        
    Returns:
        Dictionary with PDF information
    """
    try:
        reader = PdfReader(pdf_path)
        
        return {
            "num_pages": len(reader.pages),
            "metadata": reader.metadata,
            "file_size": os.path.getsize(pdf_path),
        }
    except Exception as e:
        return {
            "error": str(e)
        }




