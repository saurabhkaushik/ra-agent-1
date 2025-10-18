#!/bin/bash

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "Error: .env file not found!"
    echo "Please create a .env file from env_example.txt and add your GEMINI_API_KEY"
    exit 1
fi

# Run the backend
echo "Starting backend server..."
python main.py




