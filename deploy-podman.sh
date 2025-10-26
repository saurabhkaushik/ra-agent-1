#!/bin/bash

# Deployment script for Google Cloud Run using Podman
# This script loads secrets from .env.gcp file

set -e

echo "================================================"
echo "  RA Agent - Google Cloud Run Deployment (Podman)"
echo "================================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if podman is installed
if ! command -v podman &> /dev/null; then
    echo -e "${RED}Error: Podman is not installed${NC}"
    echo "Please install Podman from: https://podman.io/getting-started/installation"
    exit 1
fi

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo -e "${RED}Error: gcloud CLI is not installed${NC}"
    echo "Please install it from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Check if user is logged in
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &> /dev/null; then
    echo -e "${YELLOW}You need to login to Google Cloud${NC}"
    gcloud auth login
fi

# Load environment variables from .env.gcp
echo -e "${GREEN}Step 1: Loading secrets from .env.gcp${NC}"

if [ ! -f .env.gcp ]; then
    echo -e "${RED}Error: .env.gcp file not found!${NC}"
    echo ""
    echo "Please create .env.gcp file with your secrets."
    echo "You can copy from the template:"
    echo ""
    echo "  cp .env.gcp.example .env.gcp"
    echo ""
    echo "Then edit .env.gcp and fill in your real values."
    exit 1
fi

# Load variables from .env.gcp
echo "Loading environment variables..."
export $(cat .env.gcp | grep -v '^#' | grep -v '^$' | xargs)

# Validate required variables
REQUIRED_VARS=("PROJECT_ID" "GEMINI_API_KEY")
MISSING_VARS=()

for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        MISSING_VARS+=("$var")
    fi
done

if [ ${#MISSING_VARS[@]} -gt 0 ]; then
    echo -e "${RED}Error: Missing required variables in .env.gcp:${NC}"
    for var in "${MISSING_VARS[@]}"; do
        echo "  - $var"
    done
    echo ""
    echo "Please edit .env.gcp and set these variables."
    exit 1
fi

echo -e "${GREEN}✓ Secrets loaded successfully${NC}"
echo ""

# Set defaults for optional variables
REGION="${REGION:-us-central1}"
BACKEND_MEMORY="${BACKEND_MEMORY:-2Gi}"
BACKEND_CPU="${BACKEND_CPU:-2}"
BACKEND_TIMEOUT="${BACKEND_TIMEOUT:-300}"
BACKEND_MAX_INSTANCES="${BACKEND_MAX_INSTANCES:-10}"
FRONTEND_MEMORY="${FRONTEND_MEMORY:-512Mi}"
FRONTEND_CPU="${FRONTEND_CPU:-1}"

# Generate SECRET_KEY if not provided
if [ -z "$SECRET_KEY" ]; then
    SECRET_KEY=$(openssl rand -hex 32)
    echo -e "${YELLOW}Generated SECRET_KEY: $SECRET_KEY${NC}"
    echo ""
fi

# Set defaults for OAuth if not provided
GOOGLE_CLIENT_ID="${GOOGLE_CLIENT_ID:-placeholder}"
GOOGLE_CLIENT_SECRET="${GOOGLE_CLIENT_SECRET:-placeholder}"
LINKEDIN_CLIENT_ID="${LINKEDIN_CLIENT_ID:-placeholder}"
LINKEDIN_CLIENT_SECRET="${LINKEDIN_CLIENT_SECRET:-placeholder}"

# Get project ID
echo -e "${GREEN}Step 2: Configuring Google Cloud Project${NC}"
gcloud config set project $PROJECT_ID
echo "Using project: $PROJECT_ID"
echo "Using region: $REGION"
echo ""

# Enable required APIs
echo -e "${GREEN}Step 3: Enabling required APIs...${NC}"
gcloud services enable run.googleapis.com \
    cloudbuild.googleapis.com \
    containerregistry.googleapis.com \
    artifactregistry.googleapis.com

echo "APIs enabled successfully!"
echo ""

# Configure Podman authentication for Google Container Registry
echo -e "${GREEN}Step 4: Configuring Podman authentication...${NC}"

# Check if application default credentials are already configured
if gcloud auth application-default print-access-token &> /dev/null; then
    echo -e "${GREEN}✓ Application default credentials already configured${NC}"
else
    echo -e "${YELLOW}Configuring application default credentials...${NC}"
    gcloud auth application-default login
fi

# Configure Podman to use gcloud credentials helper
echo "Configuring Podman for Google Container Registry..."

# Create or update Podman configuration
PODMAN_CONFIG_DIR="$HOME/.config/containers"
mkdir -p "$PODMAN_CONFIG_DIR"

# Create registries.conf if it doesn't exist
if [ ! -f "$PODMAN_CONFIG_DIR/registries.conf" ]; then
    cat > "$PODMAN_CONFIG_DIR/registries.conf" << EOF
[registries.search]
registries = ['docker.io', 'quay.io']

[registries.insecure]
registries = []

[registries.block]
registries = []
EOF
fi

# Configure authentication for GCR using Podman
echo "Setting up authentication for Google Container Registry..."
gcloud auth configure-docker gcr.io --quiet
gcloud auth configure-docker ${REGION}-docker.pkg.dev --quiet

# Configure Podman to use gcloud credentials
echo "Configuring Podman for Google Container Registry..."

# Get access token for authentication
ACCESS_TOKEN=$(gcloud auth print-access-token)

# Configure Podman to use gcloud credentials
echo "Setting up Podman authentication..."
podman login gcr.io -u oauth2accesstoken -p "$ACCESS_TOKEN"

echo "Podman authentication configured!"
echo ""

# Build and push backend
echo -e "${GREEN}Step 5: Building Backend Podman image for linux/amd64...${NC}"
cd backend

# Build the image with Podman
echo "Building backend image with Podman..."
podman build --platform linux/amd64 -t gcr.io/$PROJECT_ID/ra-agent-backend:latest .

# Tag for GCR
podman tag gcr.io/$PROJECT_ID/ra-agent-backend:latest gcr.io/$PROJECT_ID/ra-agent-backend:latest

# Push to GCR using Podman with gcloud credentials
echo "Pushing backend image to Google Container Registry..."
podman push gcr.io/$PROJECT_ID/ra-agent-backend:latest

cd ..
echo "Backend image built and pushed!"
echo ""

# Deploy backend
echo -e "${GREEN}Step 6: Deploying Backend to Cloud Run...${NC}"
# Prepare environment variables
ENV_VARS="GEMINI_API_KEY=$GEMINI_API_KEY"
ENV_VARS="$ENV_VARS,GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID"
ENV_VARS="$ENV_VARS,GOOGLE_CLIENT_SECRET=$GOOGLE_CLIENT_SECRET"
ENV_VARS="$ENV_VARS,LINKEDIN_CLIENT_ID=$LINKEDIN_CLIENT_ID"
ENV_VARS="$ENV_VARS,LINKEDIN_CLIENT_SECRET=$LINKEDIN_CLIENT_SECRET"
ENV_VARS="$ENV_VARS,SECRET_KEY=$SECRET_KEY"
ENV_VARS="$ENV_VARS,BULLHORN_API_KEY=$BULLHORN_API_KEY"
ENV_VARS="$ENV_VARS,BULLHORN_PASSWORD=$BULLHORN_PASSWORD"
ENV_VARS="$ENV_VARS,BULLHORN_CLIENT_ID=$BULLHORN_CLIENT_ID"
ENV_VARS="$ENV_VARS,BULLHORN_CLIENT_SECRET=$BULLHORN_CLIENT_SECRET"
ENV_VARS="$ENV_VARS,PEARCH_AI_API_KEY=$PEARCH_AI_API_KEY"
ENV_VARS="$ENV_VARS,CLADO_API_KEY=$CLADO_API_KEY"
ENV_VARS="$ENV_VARS,CHROMA_PERSIST_DIR=/app/chroma_data"
ENV_VARS="$ENV_VARS,ANONYMIZED_TELEMETRY=False"
ENV_VARS="$ENV_VARS,CHROMA_TELEMETRY=False"

BACKEND_URL=$(gcloud run deploy ra-agent-backend \
    --image gcr.io/$PROJECT_ID/ra-agent-backend:latest \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --memory $BACKEND_MEMORY \
    --cpu $BACKEND_CPU \
    --timeout $BACKEND_TIMEOUT \
    --max-instances $BACKEND_MAX_INSTANCES \
    --port 8080 \
    --set-env-vars "$ENV_VARS" \
    --format="value(status.url)")

echo "Backend deployed at: $BACKEND_URL"
echo ""

# Update frontend environment with backend URL
echo -e "${GREEN}Step 7: Building Frontend with backend URL for linux/amd64...${NC}"
cd frontend

# Create production environment file
cat > .env.production << EOF
VITE_API_URL=$BACKEND_URL
EOF

# Build the image with Podman
echo "Building frontend image with Podman..."
podman build --platform linux/amd64 -t gcr.io/$PROJECT_ID/ra-agent-frontend:latest .

# Tag for GCR
podman tag gcr.io/$PROJECT_ID/ra-agent-frontend:latest gcr.io/$PROJECT_ID/ra-agent-frontend:latest

# Push to GCR using Podman with gcloud credentials
echo "Pushing frontend image to Google Container Registry..."
podman push gcr.io/$PROJECT_ID/ra-agent-frontend:latest

cd ..
echo "Frontend image built and pushed!"
echo ""

# Deploy frontend
echo -e "${GREEN}Step 8: Deploying Frontend to Cloud Run...${NC}"
FRONTEND_URL=$(gcloud run deploy ra-agent-frontend \
    --image gcr.io/$PROJECT_ID/ra-agent-frontend:latest \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --memory $FRONTEND_MEMORY \
    --cpu $FRONTEND_CPU \
    --port 8080 \
    --format="value(status.url)")

echo "Frontend deployed at: $FRONTEND_URL"
echo ""

# Update backend with frontend URL
echo -e "${GREEN}Step 9: Updating Backend with Frontend URL...${NC}"
gcloud run services update ra-agent-backend \
    --platform managed \
    --region $REGION \
    --update-env-vars "FRONTEND_URL=$FRONTEND_URL"

echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}  Deployment Complete! 🎉${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo "Backend URL:  $BACKEND_URL"
echo "Frontend URL: $FRONTEND_URL"
echo ""
echo -e "${YELLOW}Important: Update OAuth Redirect URIs${NC}"
echo "1. Google OAuth Console: Add $FRONTEND_URL/auth/callback"
echo "2. Google OAuth Console: Add $BACKEND_URL/auth/callback/google"
echo "3. LinkedIn Developer Portal: Add $BACKEND_URL/auth/callback/linkedin"
echo ""
echo -e "${GREEN}Your application is now live!${NC}"
echo ""
echo -e "${BLUE}Podman-specific notes:${NC}"
echo "- Images built with Podman and pushed directly to GCR"
echo "- Podman configuration stored in ~/.config/containers/"
echo "- Authentication handled through gcloud access tokens"
echo "- No Docker daemon required - runs rootless"