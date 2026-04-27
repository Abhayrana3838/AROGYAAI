# ArogyaAI Vercel Deployment Guide

## 🚀 Deploy ArogyaAI on Vercel

This guide will help you deploy the ArogyaAI application on Vercel's serverless platform.

### 📋 Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **GitHub Account**: For automatic deployments
3. **PostgreSQL Database**: Vercel doesn't support SQLite in production
4. **OpenAI API Key**: For AI functionality
5. **Domain Name** (Optional): For custom domain

### 🔧 Step 1: Set Up PostgreSQL Database

Since Vercel serverless functions don't support SQLite, you need a PostgreSQL database:

#### Option A: Vercel Postgres (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Create Postgres database
vercel postgres create
```

#### Option B: External PostgreSQL
- [Supabase](https://supabase.com) (Free tier available)
- [Railway](https://railway.app)
- [Heroku Postgres](https://www.heroku.com/postgres)
- [Neon](https://neon.tech)

### 🔑 Step 2: Environment Variables

Create a `.env.production` file with your production variables:

```bash
# Required
OPENAI_API_KEY=sk-your-openai-api-key
SECRET_KEY=your-super-secret-key-here
DATABASE_URL=postgresql://username:password@host:port/database

# Optional
USDA_API_KEY=your-usda-api-key
EXERCISEDB_API_KEY=your-exercise-api-key
EXERCISEDB_HOST=https://api.api-ninjas.com/v1/exercise
EXERCISEDB_BASE_URL=https://api.api-ninjas.com/v1/exercise

# Vercel specific
VERCEL=1
PYTHONPATH=/var/task
```

### 📦 Step 3: Prepare for Deployment

1. **Install Vercel CLI**:
```bash
npm i -g vercel
```

2. **Login to Vercel**:
```bash
vercel login
```

3. **Link Project**:
```bash
cd /Users/mac/Desktop/major\ project/calorieapp
vercel link
```

### 🚀 Step 4: Deploy to Vercel

#### Option A: Automatic Deployment (Recommended)
1. Push your code to GitHub
2. Import project in Vercel dashboard
3. Configure environment variables
4. Deploy automatically

#### Option B: Manual Deployment
```bash
# Deploy to Vercel
vercel --prod

# Follow the prompts to configure:
# - Project name
# - Framework preset (Other)
# - Build command (leave empty)
# - Output directory (leave empty)
# - Install command (pip install -r requirements.txt)
```

### ⚙️ Step 5: Configure Environment Variables in Vercel

1. Go to your Vercel project dashboard
2. Navigate to **Settings → Environment Variables**
3. Add all variables from Step 2

### 🗄️ Step 6: Initialize Database

After deployment, you need to initialize the database tables:

1. **Access your deployed app**
2. **The first request will automatically create tables**
3. **Or use Vercel CLI to run a script**:
```bash
vercel env pull .env.production
python update_database.py
vercel env push
```

### 🌐 Step 7: Access Your Application

Your ArogyaAI app will be available at:
- **Primary URL**: `https://your-project-name.vercel.app`
- **Custom Domain**: `https://your-domain.com` (if configured)

### 🔧 Vercel Configuration Files

#### `vercel.json`
```json
{
  "version": 2,
  "builds": [
    {
      "src": "api/index.py",
      "use": "@vercel/python"
    }
  ],
  "routes": [
    {
      "src": "/static/(.*)",
      "dest": "/static/$1"
    },
    {
      "src": "/(.*)",
      "dest": "api/index.py"
    }
  ]
}
```

#### `api/index.py`
```python
import os
import sys
from flask import Flask

# Add the parent directory to the Python path
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from server import app

# Vercel serverless function handler
def handler(environ, start_response):
    return app(environ, start_response)
```

### 📊 Features Available on Vercel

✅ **Working Features**:
- User authentication and profiles
- Food logging and meal tracking
- AI-powered food detection
- RAG chat functionality
- Dashboard with macro tracking
- Fitness and health analysis

⚠️ **Limitations**:
- **File uploads**: Limited by serverless function size
- **Real-time detection**: May have latency issues
- **Database operations**: PostgreSQL required
- **Session storage**: Uses Vercel's built-in sessions

### 🔍 Troubleshooting

#### Common Issues:

1. **Database Connection Error**:
   - Verify DATABASE_URL format
   - Check PostgreSQL server status
   - Ensure database is accessible

2. **Import Errors**:
   - Check requirements.txt
   - Verify Python version (3.9+)
   - Check file structure

3. **Static Files Not Loading**:
   - Verify vercel.json routes
   - Check static file paths
   - Clear browser cache

4. **Timeout Errors**:
   - Increase function timeout in vercel.json
   - Optimize database queries
   - Reduce image processing time

#### Debug Commands:
```bash
# View function logs
vercel logs

# Check deployment status
vercel ls

# Redeploy
vercel --prod

# Test locally
vercel dev
```

### 🔄 Continuous Deployment

Set up automatic deployments from GitHub:

1. Connect Vercel to your GitHub repository
2. Configure environment variables
3. Enable automatic deployments
4. Every push to main branch triggers deployment

### 📈 Performance Optimization

1. **Database Optimization**:
   - Use connection pooling
   - Add database indexes
   - Optimize queries

2. **Function Optimization**:
   - Reduce cold starts
   - Minimize dependencies
   - Use caching

3. **Static Asset Optimization**:
   - Compress images
   - Minify CSS/JS
   - Use CDN

### 🔒 Security Considerations

1. **Environment Variables**: Never commit secrets to Git
2. **Database Security**: Use SSL connections
3. **API Keys**: Rotate regularly
4. **HTTPS**: Enabled by default on Vercel

### 📞 Support

For Vercel-specific issues:
- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Community](https://vercel.com/community)
- Check function logs: `vercel logs`

For ArogyaAI application issues:
- Review this guide
- Check environment variables
- Verify database connection

---

## 🎉 Your ArogyaAI is now ready for Vercel deployment!

### Quick Deploy Commands:
```bash
# Install dependencies
pip install -r requirements.txt

# Deploy to Vercel
vercel --prod

# Your app is live! 🚀
```

**Access your deployed ArogyaAI at the URL provided by Vercel!**
