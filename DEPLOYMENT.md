# 🚀 Deployment Guide

This guide covers various deployment options for the Digital Receptionist system.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Docker Deployment](#docker-deployment)
- [AWS Deployment](#aws-deployment)
- [DigitalOcean Deployment](#digitalocean-deployment)
- [Heroku Deployment](#heroku-deployment)
- [Manual VPS Deployment](#manual-vps-deployment)
- [SSL/TLS Setup](#ssltls-setup)
- [Monitoring & Logs](#monitoring--logs)

## Prerequisites

- Domain name configured with DNS
- SSL certificate (Let's Encrypt recommended)
- API keys for Twilio and ElevenLabs
- Database (PostgreSQL)

## Environment Setup

1. Copy and configure environment variables:
```bash
cp .env.example .env
```

2. Set production values:
```env
NODE_ENV=production
PORT=3000
# ... other configurations
```

## Docker Deployment

### Using Docker Compose

1. **Build and start all services:**
```bash
docker-compose up -d
```

2. **Check service status:**
```bash
docker-compose ps
```

3. **View logs:**
```bash
docker-compose logs -f app
```

4. **Stop services:**
```bash
docker-compose down
```

### Using Docker Only

1. **Build image:**
```bash
docker build -t digital-receptionist .
```

2. **Run container:**
```bash
docker run -d \
  --name digital-receptionist \
  -p 3000:3000 \
  -p 8080:8080 \
  --env-file .env \
  digital-receptionist
```

## AWS Deployment

### Option 1: EC2

1. **Launch EC2 instance:**
   - Ubuntu Server 22.04 LTS
   - t3.medium or larger
   - Configure security groups (ports 22, 80, 443, 3000, 8080)

2. **Connect to instance:**
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

3. **Install dependencies:**
```bash
sudo apt update
sudo apt install -y nodejs npm postgresql docker.io docker-compose
```

4. **Clone and setup:**
```bash
git clone https://github.com/mrinzamamasghar/digital-receptionist.git
cd digital-receptionist
./scripts/setup.sh
```

5. **Start with PM2:**
```bash
npm install -g pm2
pm2 start dist/index.js --name digital-receptionist
pm2 save
pm2 startup
```

### Option 2: ECS (Elastic Container Service)

1. **Push image to ECR:**
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin your-account.dkr.ecr.us-east-1.amazonaws.com
docker build -t digital-receptionist .
docker tag digital-receptionist:latest your-account.dkr.ecr.us-east-1.amazonaws.com/digital-receptionist:latest
docker push your-account.dkr.ecr.us-east-1.amazonaws.com/digital-receptionist:latest
```

2. **Create ECS task definition and service** (use AWS Console or CLI)

### Option 3: Elastic Beanstalk

1. **Install EB CLI:**
```bash
pip install awsebcli
```

2. **Initialize and deploy:**
```bash
eb init -p docker digital-receptionist
eb create digital-receptionist-env
eb deploy
```

## DigitalOcean Deployment

### Option 1: Droplet

1. **Create Droplet:**
   - Ubuntu 22.04
   - 2GB RAM minimum
   - Add SSH key

2. **Setup:**
```bash
ssh root@your-droplet-ip
apt update && apt upgrade -y
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
apt install -y docker-compose git
git clone https://github.com/mrinzamamasghar/digital-receptionist.git
cd digital-receptionist
docker-compose up -d
```

### Option 2: App Platform

1. **Connect GitHub repository**
2. **Configure:**
   - Environment: Docker
   - HTTP Port: 3000
   - Add environment variables
3. **Deploy**

## Heroku Deployment

1. **Create Heroku app:**
```bash
heroku create digital-receptionist
```

2. **Add PostgreSQL:**
```bash
heroku addons:create heroku-postgresql:hobby-dev
```

3. **Set environment variables:**
```bash
heroku config:set NODE_ENV=production
heroku config:set TWILIO_ACCOUNT_SID=your_sid
# ... set all required env vars
```

4. **Deploy:**
```bash
git push heroku main
```

5. **Check logs:**
```bash
heroku logs --tail
```

## Manual VPS Deployment

### Requirements
- Ubuntu Server 20.04+
- 2GB RAM minimum
- 20GB storage

### Steps

1. **Update system:**
```bash
sudo apt update && sudo apt upgrade -y
```

2. **Install Node.js 18:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

3. **Install PostgreSQL:**
```bash
sudo apt install -y postgresql postgresql-contrib
sudo -u postgres createdb digital_receptionist
sudo -u postgres createuser -s yourusername
```

4. **Clone and setup:**
```bash
git clone https://github.com/mrinzamamasghar/digital-receptionist.git
cd digital-receptionist
npm install
npm run build
```

5. **Setup PM2:**
```bash
sudo npm install -g pm2
pm2 start dist/index.js --name digital-receptionist
pm2 save
pm2 startup systemd
```

6. **Configure Nginx:**
```bash
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/digital-receptionist
```

Add configuration:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/digital-receptionist /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## SSL/TLS Setup

### Using Let's Encrypt (Certbot)

1. **Install Certbot:**
```bash
sudo apt install -y certbot python3-certbot-nginx
```

2. **Obtain certificate:**
```bash
sudo certbot --nginx -d yourdomain.com
```

3. **Auto-renewal is configured automatically**

### Manual SSL Configuration

Add to Nginx configuration:
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # ... rest of configuration
}
```

## Monitoring & Logs

### PM2 Monitoring

```bash
pm2 monit
pm2 logs digital-receptionist
```

### Docker Logs

```bash
docker-compose logs -f app
docker logs -f digital-receptionist-app
```

### Log Files

Application logs are in `logs/` directory:
```bash
tail -f logs/combined.log
tail -f logs/error.log
```

### Health Checks

Monitor application health:
```bash
curl http://localhost:3000/health
```

## Post-Deployment Checklist

- [ ] Verify all services are running
- [ ] Test incoming call handling
- [ ] Verify database connections
- [ ] Check WebSocket connectivity
- [ ] Configure Twilio webhooks
- [ ] Test appointment booking
- [ ] Verify call transfers
- [ ] Set up monitoring alerts
- [ ] Configure log rotation
- [ ] Test SSL certificate
- [ ] Backup database
- [ ] Document custom configurations

## Troubleshooting

### Service won't start
```bash
# Check logs
docker-compose logs app
pm2 logs digital-receptionist

# Verify environment variables
cat .env

# Check database connection
psql -U postgres -d digital_receptionist -c "SELECT 1"
```

### Database connection issues
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test connection
psql -h localhost -U postgres -d digital_receptionist
```

### Nginx issues
```bash
# Test configuration
sudo nginx -t

# Check logs
sudo tail -f /var/log/nginx/error.log
```

## Support

For deployment issues, contact support or open an issue on GitHub.

