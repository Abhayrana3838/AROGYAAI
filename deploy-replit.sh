#!/bin/bash

# ArogyaAI Replit Deployment Script
echo "🚀 Deploying ArogyaAI to Replit..."

# Step 1: Create Replit-friendly requirements
echo "📦 Creating Replit-compatible requirements..."
cat > requirements-replit.txt << EOF
# Core Flask dependencies
flask>=2.3.0
flask-login>=0.6.0
flask-sqlalchemy>=3.0.0
werkzeug>=2.3.0
python-dotenv>=1.0.0

# Database
sqlite3

# OpenAI
openai>=1.0.0

# Basic utilities
requests>=2.31.0
numpy>=1.24.0
Pillow>=10.0.0

# RAG (minimal)
chromadb>=0.4.0

# Environment
gunicorn>=21.0.0
EOF

# Step 2: Create Replit configuration
echo "⚙️ Creating Replit configuration..."
cat > .replit << EOF
entrypoint = "python server.py"
modules = ["python"]
[nix]
channel = "stable-21_11"

[deployment]
run = ["python", "server.py"]
deploymentTarget = "cloudrun"
EOF

# Step 3: Create main.py for Replit
echo "🐍 Creating main.py for Replit..."
cat > main.py << EOF
from server import app

# Replit entrypoint
if __name__ == "__main__":
    app.run(host='0.0.0.0', port=8080)
EOF

# Step 4: Create environment template
echo "🔧 Creating .env template..."
cat > .env.example << EOF
OPENAI_API_KEY=your-openai-api-key-here
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///arogyai.db
EOF

echo "✅ Replit deployment files created!"
echo ""
echo "📋 Next Steps:"
echo "1. Go to https://replit.com/signup"
echo "2. Click 'Import from GitHub'"
echo "3. Enter: Abhayrana3838/AROGYAAI"
echo "4. Or upload files manually"
echo "5. Add your OPENAI_API_KEY to .env"
echo "6. Click 'Run' button"
echo "7. Your ArogyaAI will be live!"
echo ""
echo "🌐 Your app URL: https://your-app-name.repl.co"
