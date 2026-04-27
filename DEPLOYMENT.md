# ArogyaAI Deployment Guide

## 🚀 Quick Deployment Options

### Option 1: Docker Deployment (Recommended)

**Prerequisites:**
- Docker and Docker Compose installed
- Domain name (optional but recommended)
- SSL certificate (optional)

**Steps:**

1. **Clone and Setup:**
```bash
git clone <your-repo>
cd calorieapp
```

2. **Configure Environment:**
```bash
cp .env.example .env
# Edit .env with your API keys:
# OPENAI_API_KEY=your_openai_key
# SECRET_KEY=your_secret_key
# EXERCISEDB_API_KEY=your_exercise_key
```

3. **Deploy with Docker Compose:**
```bash
docker-compose up -d
```

4. **Setup SSL (Optional):**
```bash
# Add your SSL certificates to ./ssl/ directory
# Edit nginx.conf to uncomment HTTPS section
docker-compose restart nginx
```

**Access:** http://localhost:5002 or http://your-domain.com

---

### Option 2: Server Deployment (Ubuntu/Debian)

**Prerequisites:**
- Ubuntu 20.04+ or Debian 10+
- Root access
- Domain name

**Steps:**

1. **Run Deployment Script:**
```bash
sudo chmod +x deploy.sh
sudo ./deploy.sh
```

2. **Configure Domain:**
```bash
# Edit /etc/nginx/sites-available/arogyai
# Replace 'your-domain.com' with your actual domain
sudo nginx -t && sudo systemctl reload nginx
```

3. **Setup SSL:**
```bash
sudo certbot --nginx -d your-domain.com
```

---

### Option 3: Cloud Deployment

#### **AWS EC2:**
```bash
# Launch Ubuntu 20.04+ instance
# SSH into instance
# Follow Option 2 steps
# Open ports 80, 443 in security group
```

#### **Google Cloud Platform:**
```bash
# Create Compute Engine instance
# SSH and follow Option 2
# Configure firewall rules for ports 80, 443
```

#### **DigitalOcean:**
```bash
# Create Droplet with Ubuntu
# SSH and follow Option 2
# Setup domain in Networking settings
```

---

## 🔧 Configuration

### Environment Variables (.env):
```bash
# Required
OPENAI_API_KEY=sk-your-openai-api-key
SECRET_KEY=your-super-secret-key-here

# Optional
DATABASE_URL=sqlite:///instance/calorieapp.db
EXERCISEDB_API_KEY=your-exercise-api-key
CHROMA_PERSIST_DIR=./chroma_db
```

### Database Setup:
```bash
# Initialize database
python update_database.py

# Verify tables
sqlite3 instance/calorieapp.db ".tables"
```

---

## 🌐 Access Points

Once deployed, your ArogyaAI application will be available at:

- **Main Dashboard**: `http://your-domain.com/dashboard`
- **Food Analysis**: `http://your-domain.com/calories`
- **Meal Logging**: `http://your-domain.com/food_logging`
- **AI Coach**: `http://your-domain.com/rag_chat`
- **Fitness Tracking**: `http://your-domain.com/gym`
- **Health Analysis**: `http://your-domain.com/body_analysis`
- **Real-time Detection**: `http://your-domain.com/realtime`

---

## 🔒 Security Setup

### SSL Certificate:
```bash
# Let's Encrypt (Free)
sudo certbot --nginx -d your-domain.com

# Custom Certificate
# Place cert.pem and key.pem in ./ssl/ directory
```

### Firewall:
```bash
# UFW (Ubuntu)
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable
```

---

## 📊 Monitoring

### Check Application Status:
```bash
# Docker
docker-compose logs aromyai
docker-compose ps

# Systemd
systemctl status aromyai
journalctl -u aromyai -f

# Supervisor
supervisorctl status aromyai
supervisorctl tail aromyai
```

### Performance Monitoring:
```bash
# Check resources
docker stats
htop
df -h

# Check logs
tail -f /var/log/arogyai.log
```

---

## 🔄 Updates and Maintenance

### Update Application:
```bash
# Docker
git pull
docker-compose down
docker-compose up -d --build

# Systemd
cd /opt/arogyai
git pull
systemctl restart aromyai
```

### Backup Database:
```bash
# Backup SQLite database
cp instance/calorieapp.db backup/arogyai-$(date +%Y%m%d).db

# Automated backup
echo "0 2 * * * cp /opt/arogyai/instance/calorieapp.db /backup/" | crontab -
```

---

## 🚨 Troubleshooting

### Common Issues:

1. **Port 5002 not accessible:**
   - Check firewall settings
   - Verify service is running
   - Check nginx configuration

2. **Database errors:**
   - Run `python update_database.py`
   - Check file permissions
   - Verify SQLite file exists

3. **OpenAI API errors:**
   - Verify API key in .env
   - Check API quota/billing
   - Review network connectivity

4. **SSL Certificate issues:**
   - Verify domain DNS points to server
   - Check certificate expiration
   - Validate nginx configuration

### Log Locations:
- **Application**: `/var/log/arogyai.log`
- **Nginx**: `/var/log/nginx/error.log`
- **Systemd**: `journalctl -u aromyai`
- **Docker**: `docker-compose logs aromyai`

---

## 📞 Support

For deployment issues:
1. Check logs above
2. Verify all prerequisites
3. Test with local development first
4. Review this guide for missed steps

**Production Deployment Checklist:**
- [ ] Environment variables configured
- [ ] Database initialized
- [ ] SSL certificate installed
- [ ] Firewall configured
- [ ] Domain DNS configured
- [ ] Backup strategy in place
- [ ] Monitoring setup
- [ ] Load testing performed

🎉 **Your ArogyaAI application is now production-ready!**
