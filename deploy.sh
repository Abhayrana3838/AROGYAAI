#!/bin/bash

# ArogyaAI Deployment Script
# This script sets up and deploys the application for production

set -e

echo "🚀 Starting ArogyaAI Deployment..."

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo "❌ Please run as root (use sudo)"
    exit 1
fi

# Update system packages
echo "📦 Updating system packages..."
apt update && apt upgrade -y

# Install Python and required packages
echo "🐍 Installing Python and dependencies..."
apt install -y python3 python3-pip python3-venv nginx supervisor

# Install system dependencies
echo "🔧 Installing system dependencies..."
apt install -y build-essential libssl-dev libffi-dev python3-dev sqlite3

# Create application directory
APP_DIR="/opt/arogyai"
echo "📁 Creating application directory at $APP_DIR..."
mkdir -p $APP_DIR
cd $APP_DIR

# Copy application files
echo "📋 Copying application files..."
cp -r /Users/mac/Desktop/major\ project/calorieapp/* $APP_DIR/

# Create virtual environment
echo "🐍 Creating Python virtual environment..."
python3 -m venv venv
source venv/bin/activate

# Install Python dependencies
echo "📦 Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# Set up database
echo "🗄️ Setting up database..."
python update_database.py

# Set permissions
echo "🔐 Setting permissions..."
chown -R www-data:www-data $APP_DIR
chmod -R 755 $APP_DIR

# Create systemd service
echo "⚙️ Creating systemd service..."
cat > /etc/systemd/system/arogyai.service << EOF
[Unit]
Description=ArogyaAI Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=$APP_DIR
Environment=PATH=$APP_DIR/venv/bin
ExecStart=$APP_DIR/venv/bin/python server.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Create nginx configuration
echo "🌐 Setting up Nginx..."
cat > /etc/nginx/sites-available/arogyai << EOF
server {
    listen 80;
    server_name your-domain.com;  # Replace with your domain
    
    location / {
        proxy_pass http://127.0.0.1:5002;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

# Enable nginx site
ln -sf /etc/nginx/sites-available/arogyai /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Create supervisor configuration
echo "👥 Setting up Supervisor..."
cat > /etc/supervisor/conf.d/arogyai.conf << EOF
[program:arogyai]
command=$APP_DIR/venv/bin/python server.py
directory=$APP_DIR
user=www-data
autostart=true
autorestart=true
redirect_stderr=true
stdout_logfile=/var/log/arogyai.log
stdout_logfile_maxbytes=10MB
stdout_logfile_backups=5
EOF

# Start services
echo "🚀 Starting services..."
systemctl daemon-reload
systemctl enable aromyai.service
systemctl start aromyai.service

systemctl enable nginx
systemctl restart nginx

systemctl enable supervisor
systemctl restart supervisor

# Setup SSL (optional)
echo "🔒 Setting up SSL with Let's Encrypt..."
read -p "Do you want to setup SSL? (y/n): " setup_ssl
if [ "$setup_ssl" = "y" ]; then
    apt install -y certbot python3-certbot-nginx
    certbot --nginx -d your-domain.com  # Replace with your domain
fi

# Configure firewall
echo "🔥 Configuring firewall..."
ufw allow 22
ufw allow 80
ufw allow 443
ufw --force enable

echo "✅ ArogyaAI Deployment Complete!"
echo ""
echo "🌐 Your application is now running at: http://your-domain.com"
echo "📊 Dashboard: http://your-domain.com/dashboard"
echo "🤖 AI Coach: http://your-domain.com/rag_chat"
echo ""
echo "📋 Important Notes:"
echo "1. Replace 'your-domain.com' with your actual domain"
echo "2. Configure environment variables in .env file"
echo "3. Update OpenAI API key in .env"
echo "4. Check logs with: journalctl -u aromyai -f"
echo "5. Monitor with: supervisorctl status aromyai"
