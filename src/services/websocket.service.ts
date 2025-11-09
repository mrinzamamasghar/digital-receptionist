import WebSocket from 'ws';
import { logger } from '../utils/logger';
import { AIService } from './ai.service';

export class WebSocketServer {
    private wss: WebSocket.Server;
    private aiService: AIService;
    private port: number;

    constructor(port: number) {
        this.port = port;
        this.aiService = new AIService();
        this.wss = new WebSocket.Server({ port: this.port });
    }

    start(): void {
        this.wss.on('connection', (ws: WebSocket, req) => {
            const callSid = this.extractCallSid(req.url || '');
            logger.info('WebSocket connection established', { callSid });

            ws.on('message', async (data: Buffer) => {
                try {
                    await this.handleMessage(ws, data, callSid);
                } catch (error) {
                    logger.error('Error handling WebSocket message:', error);
                    this.sendError(ws, 'Failed to process message');
                }
            });

            ws.on('close', () => {
                logger.info('WebSocket connection closed', { callSid });
            });

            ws.on('error', (error) => {
                logger.error('WebSocket error:', error);
            });

            // Send initial greeting
            this.sendMessage(ws, {
                type: 'greeting',
                message: `Hello! Thank you for calling ${process.env.BUSINESS_NAME}. How may I assist you today?`
            });
        });

        logger.info(`WebSocket server started on port ${this.port}`);
    }

    private async handleMessage(ws: WebSocket, data: Buffer, callSid: string): Promise<void> {
        try {
            const message = JSON.parse(data.toString());

            switch (message.type) {
                case 'audio':
                    await this.handleAudioStream(ws, message.audio, callSid);
                    break;
                case 'transcript':
                    await this.handleTranscript(ws, message.transcript, callSid);
                    break;
                case 'dtmf':
                    await this.handleDTMF(ws, message.digits, callSid);
                    break;
                default:
                    logger.warn('Unknown message type:', message.type);
            }

        } catch (error) {
            logger.error('Error processing WebSocket message:', error);
            throw error;
        }
    }

    private async handleAudioStream(ws: WebSocket, audioData: string, callSid: string): Promise<void> {
        try {
            // Convert base64 audio to buffer
            const audioBuffer = Buffer.from(audioData, 'base64');

            // Transcribe audio (in production, use a proper transcription service)
            const transcript = await this.aiService.transcribeAudio(audioBuffer);

            if (transcript) {
                await this.handleTranscript(ws, transcript, callSid);
            }

        } catch (error) {
            logger.error('Error handling audio stream:', error);
            throw error;
        }
    }

    private async handleTranscript(ws: WebSocket, transcript: string, callSid: string): Promise<void> {
        try {
            logger.info('Processing transcript', { transcript, callSid });

            // Process with AI service
            const aiResponse = await this.aiService.processQuery(transcript, callSid);

            // Generate speech response
            const audioResponse = await this.aiService.generateSpeech(aiResponse.message);

            // Send response
            this.sendMessage(ws, {
                type: 'response',
                text: aiResponse.message,
                audio: audioResponse.toString('base64'),
                intent: aiResponse.intent,
                needsTransfer: aiResponse.needsTransfer,
                requiresFollowUp: aiResponse.requiresFollowUp
            });

            // If transfer is needed, signal to Twilio
            if (aiResponse.needsTransfer) {
                this.sendMessage(ws, {
                    type: 'action',
                    action: 'transfer',
                    reason: aiResponse.intent
                });
            }

        } catch (error) {
            logger.error('Error handling transcript:', error);
            throw error;
        }
    }

    private async handleDTMF(ws: WebSocket, digits: string, callSid: string): Promise<void> {
        logger.info('DTMF received', { digits, callSid });

        // Handle menu navigation or input
        const response = await this.aiService.processQuery(`User pressed ${digits}`, callSid);

        this.sendMessage(ws, {
            type: 'response',
            text: response.message,
            intent: response.intent
        });
    }

    private sendMessage(ws: WebSocket, data: any): void {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(data));
        }
    }

    private sendError(ws: WebSocket, message: string): void {
        this.sendMessage(ws, {
            type: 'error',
            message
        });
    }

    private extractCallSid(url: string): string {
        const match = url.match(/callSid=([^&]+)/);
        return match ? match[1] : 'unknown';
    }

    stop(): void {
        this.wss.close(() => {
            logger.info('WebSocket server stopped');
        });
    }
}

