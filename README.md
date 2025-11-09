# 🤖 AI-Powered Digital Receptionist

An intelligent call-handling system that automates business communication using **FreeSWITCH**, **Twilio**, and **ElevenLabs Conversational AI**. This system reduces operational costs by up to 60% while providing 24/7 customer service.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)
- [FreeSWITCH Setup](#-freeswitch-setup)
- [Deployment](#-deployment)
- [Monitoring](#-monitoring)
- [Contributing](#-contributing)
- [License](#-license)

## ✨ Features

- **🎯 Intelligent Call Routing**: AI handles 70% of calls automatically
- **📞 24/7 Availability**: Never miss a call, even after hours
- **🗓️ Smart Appointment Booking**: Integrated calendar and scheduling
- **🔄 Seamless Transfer**: Complex queries route to human agents
- **📊 Analytics Dashboard**: Real-time insights and call metrics
- **🌐 Multi-location Support**: Context-aware responses per location
- **🎙️ Natural Voice Interaction**: Human-like conversation flow
- **💾 Call Recording & Transcription**: Complete audit trail
- **📱 SMS Notifications**: Appointment confirmations and reminders
- **🔐 Secure & Compliant**: Enterprise-grade security

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CALL FLOW DIAGRAM                       │
├─────────────────────────────────────────────────────────────┤
│  [📞 Caller] ──────────────────► Call initiated             │
│       │                                                     │
│       ▼                                                     │
│  [🔧 FreeSWITCH PBX]                                        │
│   • SIP Trunk Configuration                                 │
│   • DID Routing                                             │
│       │                                                     │
│       ▼ (SIP Protocol)                                      │
│  [📱 Twilio Voice]                                          │
│   • ConversationRelay API                                    │
│   • WebSocket Streaming                                      │
│   • DTMF Detection                                           │
│       │                                                      │
│       ▼ (Real-time Audio Stream)                             │
│  [🤖 ElevenLabs AI Agent]                                    │
│   • Speech-to-Text                                           │
│   • Intent Classification                                    │
│   • NLP Processing                                           │
│   • Text-to-Speech                                           │
│       │                                                      │
│       ▼                                                      │
│  [🎯 Query Analysis]                                         │
│       │                                                      │
│       ├──► [✅ Simple: 70%] ──► AI Handles ──► End Call     │
│       └──► [🔄 Complex: 30%] ──► Transfer ──► [👤 Human]   │
└─────────────────────────────────────────────────────────────┘
```

## 🛠️ Tech Stack

| Component         | Technology           | Purpose                    |
|-------------------|----------------------|----------------------------|
| Backend           | Node.js + TypeScript | REST API & WebSocket       |
| PBX               | FreeSWITCH           | SIP routing & call control |
| Voice Platform    | Twilio               | Voice API & webhooks       |
| AI Engine         | ElevenLabs           | Conversational AI          |
| Database          | PostgreSQL           | Data persistence           |
| Web Framework     | Express.js           | HTTP server                |
| Real-time Comms   | WebSocket (ws)       | Bidirectional streaming    |
| Containerization  | Docker               | Deployment                 |

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ and npm 9+
- **Docker** & Docker Compose (optional, for containerized deployment)
- **PostgreSQL** 15+ (or use Docker)
- **FreeSWITCH** (optional, for on-premise PBX)

### Required API Keys

1. **Twilio Account**: [Sign up here](https://www.twilio.com/try-twilio)
   - Account SID
   - Auth Token
   - Phone Number
   - SIP Trunk configured

2. **ElevenLabs Account**: [Sign up here](https://elevenlabs.io/)
   - API Key
   - Voice ID

## 🚀 Installation

### Option 1: Docker Installation (Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/mrinzamamasghar/digital-receptionist.git
   cd digital-receptionist
   ```

2. **Copy environment file**
   ```bash
   cp .env.example .env
   ```

3. **Configure environment variables**
   Edit `.env` with your API keys and settings

4. **Start services**
   ```bash
   docker-compose up -d
   ```

5. **Check logs**
   ```bash
   docker-compose logs -f app
   ```

### Option 2: Manual Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/mrinzamamasghar/digital-receptionist.git
   cd digital-receptionist
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up PostgreSQL database**
   ```bash
   createdb digital_receptionist
   ```

4. **Copy and configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Run database migrations**
   ```bash
   npm run db:migrate
   ```

6. **Build the project**
   ```bash
   npm run build
   ```

7. **Start the server**
   ```bash
   npm start
   ```

   For development with hot reload:
   ```bash
   npm run dev
   ```

## ⚙️ Configuration

### Environment Variables

Edit `.env` file with your configuration:

```env
# Server Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_SIP_USERNAME=your_sip_username
TWILIO_SIP_DOMAIN=youracccount.sip.twilio.com

# ElevenLabs Configuration
ELEVENLABS_API_KEY=your_api_key
ELEVENLABS_VOICE_ID=your_voice_id
ELEVENLABS_MODEL_ID=eleven_monolingual_v1

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=digital_receptionist
DB_USER=postgres
DB_PASSWORD=your_password

# Business Configuration
BUSINESS_NAME=Your Business Name
BUSINESS_HOURS=Mon-Fri 9AM-6PM, Sat 10AM-4PM
BUSINESS_PHONE=+1234567890
BUSINESS_TIMEZONE=America/New_York

# AI Configuration
AI_CONFIDENCE_THRESHOLD=0.7
AI_TRANSFER_KEYWORDS=manager,supervisor,complaint,urgent,emergency
```

### Twilio Setup

1. **Configure Voice Webhook**
   - Go to your Twilio Console
   - Navigate to Phone Numbers → Active Numbers
   - Select your phone number
   - Under "Voice & Fax", set:
     - A CALL COMES IN: Webhook → `https://yourdomain.com/voice/incoming`
     - METHOD: POST

2. **Configure SIP Trunk**
   - Navigate to Elastic SIP Trunking
   - Create a new trunk or use existing
   - Note your SIP Domain, Username, and Password

3. **Configure Status Callback**
   - Set Status Callback URL: `https://yourdomain.com/voice/status`

## 📖 Usage

### Starting the Server

**Development Mode:**
```bash
npm run dev
```

**Production Mode:**
```bash
npm run build
npm start
```

**Using Docker:**
```bash
docker-compose up -d
```

### Testing the System

1. **Health Check**
   ```bash
   curl http://localhost:3000/health
   ```

2. **Test Incoming Call**
   Call your Twilio number to test the AI receptionist

3. **Check Logs**
   ```bash
   tail -f logs/combined.log
   ```

## 📚 API Documentation

### Voice Endpoints

#### POST /voice/incoming
Handles incoming calls from Twilio

**Request Body:**
```json
{
  "CallSid": "CA1234567890",
  "From": "+1234567890",
  "To": "+0987654321",
  "CallStatus": "ringing"
}
```

#### POST /voice/status
Receives call status updates

#### POST /voice/transfer
Transfers call to human agent

### Appointment Endpoints

#### POST /appointments
Create new appointment

**Request Body:**
```json
{
  "customerName": "John Doe",
  "customerPhone": "+1234567890",
  "appointmentDate": "2025-11-15T10:00:00Z",
  "service": "Consultation",
  "notes": "First time visitor"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "customerName": "John Doe",
    "appointmentDate": "2025-11-15T10:00:00Z",
    "status": "scheduled"
  }
}
```

#### GET /appointments/:id
Get appointment by ID

#### GET /appointments/phone/:phone
Get appointments by phone number

#### GET /appointments/slots/:date
Get available time slots for a date

#### PATCH /appointments/:id/status
Update appointment status

#### DELETE /appointments/:id
Cancel appointment

## 🔧 FreeSWITCH Setup

### Installation

**Ubuntu/Debian:**
```bash
apt-get update
apt-get install -y freeswitch freeswitch-mod-sofia freeswitch-mod-dialplan-xml
```

**Docker:**
```bash
docker-compose up -d freeswitch
```

### Configuration

1. **Copy configuration files**
   ```bash
   cp config/freeswitch/sip_profiles/external/twilio.xml /etc/freeswitch/sip_profiles/external/
   cp config/freeswitch/dialplan/default/01_ai_receptionist.xml /etc/freeswitch/dialplan/default/
   cp config/freeswitch/vars.xml /etc/freeswitch/
   ```

2. **Restart FreeSWITCH**
   ```bash
   systemctl restart freeswitch
   ```

3. **Verify SIP registration**
   ```bash
   fs_cli -x "sofia status gateway twilio_trunk"
   ```

## 🚀 Deployment

### Production Deployment Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure SSL/TLS certificates
- [ ] Set up firewall rules
- [ ] Configure reverse proxy (Nginx/Apache)
- [ ] Set up monitoring and logging
- [ ] Configure database backups
- [ ] Set up log rotation
- [ ] Configure rate limiting
- [ ] Enable security headers

### Nginx Reverse Proxy Example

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
    
    location /conversation {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
```

### Cloud Deployment

**AWS:**
- Deploy on EC2 or ECS
- Use RDS for PostgreSQL
- Use Route53 for DNS
- Use CloudWatch for monitoring

**DigitalOcean:**
- Deploy on Droplet or App Platform
- Use Managed PostgreSQL
- Use Spaces for backups

**Heroku:**
```bash
heroku create digital-receptionist
heroku addons:create heroku-postgresql:hobby-dev
git push heroku main
```

## 📊 Monitoring

### Key Metrics to Track

- Call answer rate
- AI handling rate (target: 70%)
- Average response time
- Transfer rate (target: 30%)
- Call duration
- System uptime

### Logging

Logs are stored in the `logs/` directory:
- `combined.log` - All logs
- `error.log` - Error logs only

View logs in real-time:
```bash
tail -f logs/combined.log
```

## 🧪 Testing

Run tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test:coverage
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Support

For support and questions:
- 📧 Email: support@yourdomain.com
- 💬 Issues: [GitHub Issues](https://github.com/mrinzamamasghar/digital-receptionist/issues)
- 📖 Documentation: [Wiki](https://github.com/mrinzamamasghar/digital-receptionist/wiki)

## 🙏 Acknowledgments

- [Twilio](https://www.twilio.com/) for voice platform
- [ElevenLabs](https://elevenlabs.io/) for conversational AI
- [FreeSWITCH](https://freeswitch.org/) for PBX functionality


**Made with ❤️ by [Inzamam Asghar](https://dev.to/inzamam_asghar_a87b39e8df)**

⭐ Star us on GitHub if this project helped you!

