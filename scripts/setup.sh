#!/bin/bash

# Digital Receptionist Setup Script
# This script automates the setup process

set -e

echo "🤖 Digital Receptionist Setup Script"
echo "======================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v) detected${NC}"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed. Please install npm first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ npm $(npm -v) detected${NC}"

# Check if Docker is installed (optional)
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✅ Docker $(docker -v | cut -d' ' -f3 | cut -d',' -f1) detected${NC}"
    DOCKER_AVAILABLE=true
else
    echo -e "${YELLOW}⚠️  Docker not found. Manual PostgreSQL setup required.${NC}"
    DOCKER_AVAILABLE=false
fi

# Create necessary directories
echo ""
echo "📁 Creating directories..."
mkdir -p logs
mkdir -p config/freeswitch/sip_profiles/external
mkdir -p config/freeswitch/dialplan/default
echo -e "${GREEN}✅ Directories created${NC}"

# Copy environment file
echo ""
echo "⚙️  Setting up environment..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✅ .env file created${NC}"
    echo -e "${YELLOW}⚠️  Please edit .env file with your API keys and configuration${NC}"
else
    echo -e "${YELLOW}⚠️  .env file already exists. Skipping...${NC}"
fi

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install
echo -e "${GREEN}✅ Dependencies installed${NC}"

# Ask user if they want to use Docker
echo ""
if [ "$DOCKER_AVAILABLE" = true ]; then
    read -p "Do you want to use Docker for PostgreSQL? (y/n): " use_docker
    if [ "$use_docker" = "y" ] || [ "$use_docker" = "Y" ]; then
        echo "🐳 Starting PostgreSQL with Docker..."
        docker-compose up -d postgres
        echo -e "${GREEN}✅ PostgreSQL started${NC}"
        echo "Waiting for PostgreSQL to be ready..."
        sleep 10
    else
        echo -e "${YELLOW}⚠️  Please ensure PostgreSQL is running and accessible${NC}"
        read -p "Press enter when PostgreSQL is ready..."
    fi
else
    echo -e "${YELLOW}⚠️  Please ensure PostgreSQL is running and accessible${NC}"
    read -p "Press enter when PostgreSQL is ready..."
fi

# Run database migrations
echo ""
echo "🗄️  Running database migrations..."
if npm run db:migrate 2>/dev/null; then
    echo -e "${GREEN}✅ Database migrations completed${NC}"
else
    echo -e "${YELLOW}⚠️  Database migrations failed or migration script not found${NC}"
    echo -e "${YELLOW}   Database will be initialized on first run${NC}"
fi

# Build the project
echo ""
echo "🔨 Building project..."
npm run build
echo -e "${GREEN}✅ Project built successfully${NC}"

# Summary
echo ""
echo "======================================"
echo -e "${GREEN}✅ Setup completed successfully!${NC}"
echo "======================================"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your API keys"
echo "2. Configure Twilio webhooks to point to your server"
echo "3. Set up FreeSWITCH (if using on-premise PBX)"
echo ""
echo "To start the server:"
echo "  Development: npm run dev"
echo "  Production:  npm start"
echo "  Docker:      docker-compose up -d"
echo ""
echo "To check health:"
echo "  curl http://localhost:3000/health"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"

