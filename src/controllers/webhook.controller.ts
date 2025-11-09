import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import { createError } from '../middleware/error-handler';

export class WebhookController {
    async handleElevenLabsWebhook(req: Request, res: Response): Promise<void> {
        try {
            const event = req.body;

            logger.info('ElevenLabs webhook received', { eventType: event.type });

            // Process different ElevenLabs events
            switch (event.type) {
                case 'conversation.started':
                    logger.info('Conversation started', { conversationId: event.conversation_id });
                    break;
                case 'conversation.ended':
                    logger.info('Conversation ended', { conversationId: event.conversation_id });
                    break;
                case 'transcript.update':
                    logger.info('Transcript update', { transcript: event.transcript });
                    break;
                default:
                    logger.warn('Unknown ElevenLabs event type', { eventType: event.type });
            }

            res.status(200).json({ success: true });

        } catch (error) {
            logger.error('Error handling ElevenLabs webhook:', error);
            throw createError('Failed to handle webhook', 500);
        }
    }

    async handleFreeSwitchEvent(req: Request, res: Response): Promise<void> {
        try {
            const event = req.body;

            logger.info('FreeSWITCH event received', { eventName: event.eventName });

            // Process FreeSWITCH events
            // This can be used for monitoring and logging

            res.status(200).json({ success: true });

        } catch (error) {
            logger.error('Error handling FreeSWITCH event:', error);
            throw createError('Failed to handle FreeSWITCH event', 500);
        }
    }
}

