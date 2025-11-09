import { Router } from 'express';
import { VoiceController } from '../controllers/voice.controller';

const router = Router();
const voiceController = new VoiceController();

// Twilio voice webhook endpoints
router.post('/incoming', voiceController.handleIncomingCall.bind(voiceController));
router.post('/status', voiceController.handleCallStatus.bind(voiceController));
router.post('/gather', voiceController.handleGather.bind(voiceController));
router.post('/transfer', voiceController.handleTransfer.bind(voiceController));
router.post('/recording', voiceController.handleRecording.bind(voiceController));

export { router as voiceRoutes };

