# Windows Setup Guide

This guide provides instructions for setting up the Digital Receptionist on Windows.

## Prerequisites for Windows

1. **Node.js 18+**: Download from [nodejs.org](https://nodejs.org/)
2. **PostgreSQL**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
3. **Docker Desktop** (optional): Download from [docker.com](https://www.docker.com/products/docker-desktop/)
4. **Git for Windows**: Download from [git-scm.com](https://git-scm.com/download/win)

## Setup Steps

### Option 1: Using Docker Desktop (Recommended)

1. **Install Docker Desktop** and ensure it's running

2. **Clone the repository**
   ```powershell
   git clone https://github.com/mrinzamamasghar/digital-receptionist.git
   cd digital-receptionist
   ```

3. **Copy environment file**
   ```powershell
   copy .env.example .env
   ```

4. **Edit .env file** with your API keys (use Notepad or VS Code)

5. **Start services**
   ```powershell
   docker-compose up -d
   ```

6. **Check logs**
   ```powershell
   docker-compose logs -f app
   ```

### Option 2: Manual Installation

1. **Install Node.js and PostgreSQL** (see prerequisites above)

2. **Clone repository**
   ```powershell
   git clone https://github.com/mrinzamamasghar/digital-receptionist.git
   cd digital-receptionist
   ```

3. **Install dependencies**
   ```powershell
   npm install
   ```

4. **Create database**
   Open pgAdmin or use psql:
   ```sql
   CREATE DATABASE digital_receptionist;
   ```

5. **Configure environment**
   ```powershell
   copy .env.example .env
   ```
   Edit `.env` with your settings

6. **Run migrations**
   ```powershell
   npm run db:migrate
   ```

7. **Build project**
   ```powershell
   npm run build
   ```

8. **Start server**
   
   Development mode:
   ```powershell
   npm run dev
   ```
   
   Production mode:
   ```powershell
   npm start
   ```

## Running Scripts on Windows

Since the `.sh` scripts are for Unix systems, here are the Windows equivalents:

### Development Server

```powershell
# Start PostgreSQL (if using Docker)
docker-compose up -d postgres

# Start development server
npm run dev
```

### Production Build

```powershell
# Install dependencies
npm ci --only=production

# Build
npm run build

# Start
npm start
```

## Using Windows Subsystem for Linux (WSL)

For the best experience, consider using WSL2:

1. **Install WSL2**
   ```powershell
   wsl --install
   ```

2. **Open Ubuntu terminal and follow the Linux setup**
   ```bash
   cd /mnt/c/Users/mrinzamamasghar/path/to/digital-receptionist
   ./scripts/setup.sh
   ```

## Troubleshooting

### Port Already in Use

```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### PostgreSQL Connection Issues

1. Check if PostgreSQL service is running:
   - Open Services (services.msc)
   - Find "postgresql-x64-15"
   - Ensure it's running

2. Verify connection in `.env`:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=digital_receptionist
   DB_USER=postgres
   DB_PASSWORD=your_password
   ```

### Docker Issues

1. Ensure Docker Desktop is running
2. Check Docker settings:
   - Resources → Memory: At least 4GB
   - Resources → Enable integration with WSL

## Firewall Configuration

If hosting on Windows, configure Windows Firewall:

1. Open Windows Defender Firewall
2. Click "Advanced settings"
3. Create new Inbound Rules for:
   - Port 3000 (HTTP API)
   - Port 8080 (WebSocket)
   - Port 5060 (SIP - if using FreeSWITCH)

## Using PM2 on Windows

Install PM2 globally:
```powershell
npm install -g pm2
npm install -g pm2-windows-startup

pm2-startup install
pm2 start dist/index.js --name digital-receptionist
pm2 save
```

## Next Steps

1. Configure Twilio webhooks to point to your server
2. If using FreeSWITCH, consider running it on a Linux VM or WSL
3. Set up ngrok for local testing:
   ```powershell
   ngrok http 3000
   ```

## Support

For Windows-specific issues, please check:
- [Node.js Windows Documentation](https://nodejs.org/en/docs/)
- [PostgreSQL Windows Documentation](https://www.postgresql.org/docs/)
- [Docker Desktop Documentation](https://docs.docker.com/desktop/windows/)

