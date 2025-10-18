# 🚀 Quick Deployment Guide

Deploy your RA Agent to Google Cloud Run in 3 easy steps!

## ⚡ Quick Start

### **Step 1: Create .env.gcp with your secrets**

**Option A: Interactive Setup (Recommended)**
```bash
./setup-env.sh
```
This will guide you through entering all required values.

**Option B: Manual Setup**
```bash
cp .env.gcp.template .env.gcp
nano .env.gcp  # Edit with your values
```

**Minimum required in .env.gcp:**
```bash
PROJECT_ID=your-gcp-project-id
GEMINI_API_KEY=your-gemini-api-key
```

### **Step 2: Deploy to Cloud Run**
```bash
./deploy.sh
```

That's it! The script will:
- Load secrets from `.env.gcp`
- Build Docker images for linux/amd64
- Deploy both backend and frontend to Cloud Run
- Configure everything automatically

### **Step 3: Test Your Deployment**
```bash
# Get your frontend URL
gcloud run services describe ra-agent-frontend --region us-central1 --format='value(status.url)'

# Open in browser
open $(gcloud run services describe ra-agent-frontend --region us-central1 --format='value(status.url)')
```

---

## 📁 What's in .env.gcp?

### **Required:**
- `PROJECT_ID` - Your GCP project ID
- `GEMINI_API_KEY` - API key from https://makersuite.google.com/app/apikey

### **Optional:**
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` - For Google OAuth
- `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` - For LinkedIn OAuth
- `SECRET_KEY` - Auto-generated if not provided
- `REGION` - Default: us-central1
- `BACKEND_MEMORY`, `BACKEND_CPU`, etc. - Cloud Run settings

---

## 🔄 Common Workflows

### **Update Environment Variables**
Edit `.env.gcp` and redeploy:
```bash
nano .env.gcp
./deploy.sh
```

### **View Deployment URLs**
```bash
# Backend
gcloud run services describe ra-agent-backend --region us-central1 --format='value(status.url)'

# Frontend
gcloud run services describe ra-agent-frontend --region us-central1 --format='value(status.url)'
```

### **View Logs**
```bash
# Backend logs
gcloud run services logs read ra-agent-backend --region us-central1 --limit 50

# Frontend logs  
gcloud run services logs read ra-agent-frontend --region us-central1 --limit 50
```

### **Redeploy After Code Changes**
```bash
./deploy.sh
```

---

## 🧪 Local Testing First?

Test locally before deploying:

```bash
# Run both backend and frontend locally
./run-local-docker.sh

# Open frontend at http://localhost:3000
# Backend available at http://localhost:8000
```

This runs the **exact same Docker images** that will be deployed to Cloud Run!

---

## 📚 More Information

- **Detailed Guide:** See `GCP_DEPLOYMENT_GUIDE.md`
- **Local Testing:** See `docker-compose.local.yml`
- **Troubleshooting:** Check `GCP_DEPLOYMENT_GUIDE.md` → Troubleshooting section

---

## 🔒 Security

- ✅ `.env.gcp` is in `.gitignore` - never committed
- ✅ All secrets loaded from `.env.gcp` at deploy time
- ✅ No secrets hardcoded in scripts
- ✅ OAuth optional - can deploy without it

---

## 💡 Quick Tips

1. **Start simple:** Just set `PROJECT_ID` and `GEMINI_API_KEY`
2. **Test locally first:** Use `./run-local-docker.sh`
3. **Add OAuth later:** Deploy without OAuth, add credentials later
4. **Check logs:** If something fails, check Cloud Run logs
5. **Auto-scaling:** Cloud Run scales to zero when not in use (saves $$)

---

## ✅ Files You Need

| File | Purpose | Status |
|------|---------|--------|
| `.env.gcp` | Your secrets (create from template) | ⚠️ **You need to create this** |
| `.env.gcp.template` | Template for secrets | ✅ Provided |
| `deploy.sh` | Main deployment script | ✅ Ready |
| `setup-env.sh` | Interactive setup helper | ✅ Ready |

---

## 🎯 Expected Results

**After running `./deploy.sh`:**

```
================================================
  Deployment Complete! 🎉
================================================

Backend URL:  https://ra-agent-backend-xxx-uc.a.run.app
Frontend URL: https://ra-agent-frontend-xxx-uc.a.run.app

Your application is now live!
```

**Test backend:**
```bash
curl https://ra-agent-backend-xxx-uc.a.run.app/health
# Returns: {"status":"healthy","candidate_count":30,"message":"Semantic matching engine is running"}
```

**Open frontend:**
```bash
open https://ra-agent-frontend-xxx-uc.a.run.app
# Opens your live application!
```

---

## 🆘 Quick Troubleshooting

### `.env.gcp not found`
```bash
./setup-env.sh  # Creates it interactively
```

### `gcloud not found`
```bash
brew install --cask google-cloud-sdk  # macOS
# Or: https://cloud.google.com/sdk/docs/install
```

### `Permission denied`
```bash
chmod +x deploy.sh setup-env.sh run-local-docker.sh
```

### Backend fails to start
```bash
# Check logs for errors
gcloud run services logs read ra-agent-backend --region us-central1 --limit 50

# Common issue: Invalid Gemini API key
# Fix: Update GEMINI_API_KEY in .env.gcp and redeploy
```

---

## 🎉 You're Ready!

Create your `.env.gcp` and deploy:

```bash
./setup-env.sh
./deploy.sh
```

Your application will be live in 5-10 minutes! 🚀

