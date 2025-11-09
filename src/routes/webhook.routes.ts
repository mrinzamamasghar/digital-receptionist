import { Router } from 'express';
import { WebhookController } from '../controllers/webhook.controller';

const router = Router();
const webhookController = new WebhookController();

// ElevenLabs and other webhook endpoints
router.post('/elevenlabs', webhookController.handleElevenLabsWebhook.bind(webhookController));
router.post('/freeswitch', webhookController.handleFreeSwitchEvent.bind(webhookController));

export { router as webhookRoutes };

