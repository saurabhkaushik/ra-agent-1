# 🚀 Quick Deploy to Google Cloud Run

Get your app live in **10 minutes**!

## ⚡ One-Command Deployment

```bash
./deploy.sh
```

That's it! The script will guide you through everything.

## 📋 What You'll Need

Before running the script, have these ready:

1. **Google Cloud Account** (free tier available)
   - Sign up: https://cloud.google.com/

2. **API Keys & OAuth Credentials**
   - ✅ Gemini API Key: https://makersuite.google.com/app/apikey
   - ✅ Google OAuth: https://console.cloud.google.com/apis/credentials
   - ✅ LinkedIn OAuth: https://www.linkedin.com/developers/apps

3. **Tools Installed**
   ```bash
   # Install gcloud CLI
   brew install --cask google-cloud-sdk
   
   # Install Docker
   brew install --cask docker
   ```

## 🎯 Deployment Steps

### Step 1: Login to Google Cloud
```bash
gcloud auth login
```

### Step 2: Run Deployment Script
```bash
./deploy.sh
```

The script will:
- ✅ Create/select project
- ✅ Enable required APIs
- ✅ Ask for your API keys
- ✅ Build Docker images
- ✅ Deploy backend & frontend
- ✅ Configure services
- ✅ Show you the URLs

### Step 3: Update OAuth Redirect URIs

After deployment, you'll get two URLs:
- Backend: `https://ra-agent-backend-xxxxx.run.app`
- Frontend: `https://ra-agent-frontend-xxxxx.run.app`

**Update these in:**

1. **Google OAuth Console**
   - Go to: https://console.cloud.google.com/apis/credentials
   - Add redirect URI: `https://YOUR_BACKEND_URL/auth/callback/google`
   - Add redirect URI: `https://YOUR_FRONTEND_URL/auth/callback`

2. **LinkedIn Developer Portal**
   - Go to: https://www.linkedin.com/developers/apps
   - Add redirect URL: `https://YOUR_BACKEND_URL/auth/callback/linkedin`

### Step 4: Test Your App! 🎉

Open your frontend URL and start matching candidates!

## 🔧 Manual Deployment

Prefer to deploy individually?

```bash
# Deploy backend only
./deploy-manual.sh backend

# Deploy frontend only
./deploy-manual.sh frontend

# Deploy both
./deploy-manual.sh both
```

## 💰 Cost Estimate

**Free Tier:**
- 2 million requests/month
- 360,000 GB-seconds memory
- 180,000 vCPU-seconds

**Beyond Free Tier:**
- ~$25-70/month for moderate usage
- Free tier usually covers development/testing

## 🆘 Troubleshooting

### Script fails at "Enable APIs"
```bash
# Enable manually
gcloud services enable run.googleapis.com cloudbuild.googleapis.com
```

### OAuth login doesn't work
- Double-check redirect URIs match exactly
- Include `https://` protocol
- No trailing slashes

### Can't find deployment URLs
```bash
# Get backend URL
gcloud run services describe ra-agent-backend \
  --region us-central1 --format="value(status.url)"

# Get frontend URL
gcloud run services describe ra-agent-frontend \
  --region us-central1 --format="value(status.url)"
```

### Want to update after changes?
```bash
# Just run deploy again
./deploy.sh

# Or deploy individual services
./deploy-manual.sh backend
```

## 📚 Need More Details?

- **Full Guide:** See `DEPLOYMENT_GUIDE.md`
- **Production Setup:** See `PRODUCTION_SETUP.md`
- **Main README:** See `README.md`

## 🎉 You're Live!

Your semantic job-candidate matching engine is now running in the cloud!

**What's Next?**
1. Upload some candidates
2. Create a job description
3. Find perfect matches with AI
4. Share with your team

---

**Questions?** Check the troubleshooting section or open an issue.


