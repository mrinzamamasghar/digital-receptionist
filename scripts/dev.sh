#!/bin/bash

# Development startup script

echo "🚀 Starting Digital Receptionist in Development Mode..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Running setup..."
    ./scripts/setup.sh
fi

# Start PostgreSQL with Docker (if available)
if command -v docker-compose &> /dev/null; then
    echo "🐳 Starting PostgreSQL..."
    docker-compose up -d postgres
    echo "⏳ Waiting for database..."
    sleep 5
fi

# Start the development server
echo "🔧 Starting development server..."
npm run dev

