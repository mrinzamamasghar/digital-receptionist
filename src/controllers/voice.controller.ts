import { Request, Response } from 'express';
import twilio from 'twilio';
import { logger } from '../utils/logger';
import { CallLogModel } from '../models/call-log.model';
import { AIService } from '../services/ai.service';
import { createError } from '../middleware/error-handler';

const VoiceResponse = twilio.twiml.VoiceResponse;

export class VoiceController {
    private callLogModel: CallLogModel;
    private aiService: AIService;

    constructor() {
        this.callLogModel = new CallLogModel();
        this.aiService = new AIService();
    }

    async handleIncomingCall(req: Request, res: Response): Promise<void> {
        try {
            const { CallSid, From, To, CallStatus } = req.body;

            logger.info('Incoming call received', { CallSid, From, To, CallStatus });

            // Log the call
            await this.callLogModel.create({
                callSid: CallSid,
                fromNumber: From,
                toNumber: To,
                callStatus: CallStatus
            });

            const twiml = new VoiceResponse();

            // Greeting message
            twiml.say({
                voice: 'Polly.Amy-Neural'
            }, `Hello! Thank you for calling ${process.env.BUSINESS_NAME}. Please hold while I connect you to our AI assistant.`);

            // Connect to AI agent via WebSocket
            const connect = twiml.connect();
            connect.conversationRelay({
                url: `wss://${req.get('host')}${process.env.WS_PATH || '/conversation'}`,
                voice: 'Polly.Amy-Neural',
                dtmfDetection: true,
                parameters: {
                    callSid: CallSid,
                    from: From,
                    to: To
                }
            });

            // Fallback if AI connection fails
            twiml.say('I apologize, but our AI assistant is currently unavailable. Let me transfer you to our support team.');
            twiml.dial({
                timeout: 30,
                record: 'record-from-answer'
            }, process.env.BUSINESS_PHONE);

            res.type('text/xml');
            res.send(twiml.toString());

        } catch (error) {
            logger.error('Error handling incoming call:', error);
            throw createError('Failed to handle incoming call', 500);
        }
    }

    async handleGather(req: Request, res: Response): Promise<void> {
        try {
            const { CallSid, Digits, SpeechResult } = req.body;

            logger.info('Gather input received', { CallSid, Digits, SpeechResult });

            const input = SpeechResult || Digits;
            const twiml = new VoiceResponse();

            // Process input with AI
            const aiResponse = await this.aiService.processQuery(input, CallSid);

            if (aiResponse.needsTransfer) {
                twiml.say('Let me transfer you to our support team.');
                twiml.redirect('/voice/transfer');
            } else {
                twiml.say(aiResponse.message);

                if (aiResponse.requiresFollowUp) {
                    twiml.gather({
                        input: ['speech', 'dtmf'],
                        timeout: 5,
                        action: '/voice/gather',
                        method: 'POST'
                    }).say('Is there anything else I can help you with?');
                } else {
                    twiml.say('Thank you for calling. Have a great day!');
                    twiml.hangup();
                }
            }

            res.type('text/xml');
            res.send(twiml.toString());

        } catch (error) {
            logger.error('Error handling gather:', error);
            throw createError('Failed to handle gather input', 500);
        }
    }

    async handleTransfer(req: Request, res: Response): Promise<void> {
        try {
            const { CallSid } = req.body;

            logger.info('Transferring call to human', { CallSid });

            await this.callLogModel.updateCallLog(CallSid, {
                transferredToHuman: true
            });

            const twiml = new VoiceResponse();
            twiml.say('Transferring you to our support team. Please hold.');

            const dial = twiml.dial({
                timeout: 30,
                record: 'record-from-answer'
            });

            dial.queue(process.env.SUPPORT_QUEUE_NAME || 'SupportQueue', {
                url: '/voice/queue-callback',
                method: 'POST'
            });

            res.type('text/xml');
            res.send(twiml.toString());

        } catch (error) {
            logger.error('Error handling transfer:', error);
            throw createError('Failed to transfer call', 500);
        }
    }

    async handleCallStatus(req: Request, res: Response): Promise<void> {
        try {
            const { CallSid, CallStatus, CallDuration, RecordingUrl } = req.body;

            logger.info('Call status update', { CallSid, CallStatus, CallDuration });

            await this.callLogModel.updateCallLog(CallSid, {
                callStatus: CallStatus,
                callDuration: parseInt(CallDuration || '0'),
                recordingUrl: RecordingUrl
            });

            res.status(200).json({ success: true });

        } catch (error) {
            logger.error('Error handling call status:', error);
            throw createError('Failed to update call status', 500);
        }
    }

    async handleRecording(req: Request, res: Response): Promise<void> {
        try {
            const { CallSid, RecordingUrl, RecordingDuration } = req.body;

            logger.info('Recording received', { CallSid, RecordingUrl, RecordingDuration });

            await this.callLogModel.updateCallLog(CallSid, {
                recordingUrl: RecordingUrl
            });

            res.status(200).json({ success: true });

        } catch (error) {
            logger.error('Error handling recording:', error);
            throw createError('Failed to handle recording', 500);
        }
    }
}

