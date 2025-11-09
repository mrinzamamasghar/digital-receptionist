#!/bin/bash

# Production deployment script

set -e

echo "🚀 Deploying Digital Receptionist to Production..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please create it first."
    exit 1
fi

# Check if NODE_ENV is production
if grep -q "NODE_ENV=production" .env; then
    echo "✅ NODE_ENV is set to production"
else
    echo "⚠️  Warning: NODE_ENV is not set to production"
    read -p "Continue anyway? (y/n): " continue_deploy
    if [ "$continue_deploy" != "y" ]; then
        exit 1
    fi
fi

# Pull latest changes
echo "📥 Pulling latest changes..."
git pull origin main

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --only=production

# Build the project
echo "🔨 Building project..."
npm run build

# Run database migrations
echo "🗄️  Running database migrations..."
npm run db:migrate || echo "⚠️  Migration skipped"

# Restart the application
echo "🔄 Restarting application..."
if command -v pm2 &> /dev/null; then
    pm2 restart digital-receptionist || pm2 start dist/index.js --name digital-receptionist
    echo "✅ Application restarted with PM2"
elif command -v systemctl &> /dev/null; then
    sudo systemctl restart digital-receptionist
    echo "✅ Application restarted with systemd"
else
    echo "⚠️  Please restart the application manually"
fi

echo "✅ Deployment completed successfully!"

