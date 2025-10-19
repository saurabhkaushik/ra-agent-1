#!/bin/bash

# Manual deployment script for individual services
# Use this for deploying backend or frontend separately

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check arguments
if [ $# -lt 1 ]; then
    echo "Usage: ./deploy-manual.sh [backend|frontend|both]"
    exit 1
fi

SERVICE=$1
PROJECT_ID=$(gcloud config get-value project 2>/dev/null)
REGION="us-central1"

if [ -z "$PROJECT_ID" ]; then
    echo -e "${RED}No project selected. Run: gcloud config set project PROJECT_ID${NC}"
    exit 1
fi

deploy_backend() {
    echo -e "${GREEN}Deploying Backend...${NC}"
    
    cd backend
    
    # Build image for Cloud Run (linux/amd64 platform)
    echo "Building Docker image for linux/amd64..."
    docker buildx build --platform linux/amd64 -t gcr.io/$PROJECT_ID/ra-agent-backend:latest --load .
    
    # Push image
    echo "Pushing to Container Registry..."
    docker push gcr.io/$PROJECT_ID/ra-agent-backend:latest
    
    # Deploy to Cloud Run
    echo "Deploying to Cloud Run..."
    gcloud run deploy ra-agent-backend \
        --image gcr.io/$PROJECT_ID/ra-agent-backend:latest \
        --platform managed \
        --region $REGION \
        --allow-unauthenticated \
        --memory 2Gi \
        --cpu 2 \
        --timeout 300 \
        --max-instances 10
    
    cd ..
    
    echo -e "${GREEN}Backend deployed successfully!${NC}"
}

deploy_frontend() {
    echo -e "${GREEN}Deploying Frontend...${NC}"
    
    # Get backend URL
    BACKEND_URL=$(gcloud run services describe ra-agent-backend \
        --platform managed \
        --region $REGION \
        --format="value(status.url)" 2>/dev/null)
    
    if [ -z "$BACKEND_URL" ]; then
        echo -e "${YELLOW}Warning: Backend not found. Using placeholder URL${NC}"
        BACKEND_URL="https://ra-agent-backend-XXXXXX.run.app"
    fi
    
    cd frontend
    
    # Create production environment
    cat > .env.production << EOF
VITE_API_URL=$BACKEND_URL
EOF
    
    # Build image
    echo "Building Docker image..."
    docker build -t gcr.io/$PROJECT_ID/ra-agent-frontend:latest .
    
    # Push image
    echo "Pushing to Container Registry..."
    docker push gcr.io/$PROJECT_ID/ra-agent-frontend:latest
    
    # Deploy to Cloud Run
    echo "Deploying to Cloud Run..."
    gcloud run deploy ra-agent-frontend \
        --image gcr.io/$PROJECT_ID/ra-agent-frontend:latest \
        --platform managed \
        --region $REGION \
        --allow-unauthenticated \
        --memory 512Mi \
        --cpu 1
    
    cd ..
    
    echo -e "${GREEN}Frontend deployed successfully!${NC}"
}

case $SERVICE in
    backend)
        deploy_backend
        ;;
    frontend)
        deploy_frontend
        ;;
    both)
        deploy_backend
        deploy_frontend
        ;;
    *)
        echo "Invalid option. Use: backend, frontend, or both"
        exit 1
        ;;
esac

echo -e "${GREEN}Deployment complete!${NC}"

