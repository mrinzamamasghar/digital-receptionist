import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/error-handler';
import { voiceRoutes } from './routes/voice.routes';
import { appointmentRoutes } from './routes/appointment.routes';
import { webhookRoutes } from './routes/webhook.routes';
import { Database } from './database/database';
import { WebSocketServer } from './services/websocket.service';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'Digital Receptionist AI'
    });
});

// Routes
app.use('/voice', voiceRoutes);
app.use('/appointments', appointmentRoutes);
app.use('/webhook', webhookRoutes);

// Error handling
app.use(errorHandler);

// Initialize database and start server
async function startServer() {
    try {
        // Initialize database
        await Database.getInstance().initialize();
        logger.info('Database connected successfully');

        // Start Express server
        const server = app.listen(PORT, HOST, () => {
            logger.info(`🚀 Digital Receptionist server running on http://${HOST}:${PORT}`);
            logger.info(`📞 Twilio webhook endpoint: http://${HOST}:${PORT}/voice/incoming`);
            logger.info(`🤖 AI WebSocket endpoint: ws://${HOST}:${process.env.WS_PORT || 8080}${process.env.WS_PATH || '/conversation'}`);
        });

        // Initialize WebSocket server
        const wsServer = new WebSocketServer(parseInt(process.env.WS_PORT || '8080'));
        wsServer.start();

        // Graceful shutdown
        process.on('SIGTERM', async () => {
            logger.info('SIGTERM signal received: closing HTTP server');
            server.close(async () => {
                logger.info('HTTP server closed');
                await Database.getInstance().close();
                process.exit(0);
            });
        });

    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();

export default app;

