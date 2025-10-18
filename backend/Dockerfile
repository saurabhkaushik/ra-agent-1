# Backend Dockerfile for Google Cloud Run
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Set environment variables
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for better caching
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create uploads directory
RUN mkdir -p uploads/resumes uploads/profiles

# Create directory for ChromaDB persistence
RUN mkdir -p /app/chroma_data

# Expose port (Cloud Run will set PORT env var, default to 8080)
EXPOSE 8080

# Run the application using Python directly to avoid shell issues
CMD exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8080}

