import axios from 'axios';
import { logger } from '../utils/logger';
import { CallLogModel } from '../models/call-log.model';
import { AppointmentModel } from '../models/appointment.model';

export interface AIResponse {
    message: string;
    intent: string;
    confidence: number;
    needsTransfer: boolean;
    requiresFollowUp: boolean;
    data?: any;
}

export class AIService {
    private elevenLabsApiKey: string;
    private elevenLabsApiUrl: string;
    private confidenceThreshold: number;
    private transferKeywords: string[];
    private callLogModel: CallLogModel;
    private appointmentModel: AppointmentModel;

    constructor() {
        this.elevenLabsApiKey = process.env.ELEVENLABS_API_KEY || '';
        this.elevenLabsApiUrl = 'https://api.elevenlabs.io/v1';
        this.confidenceThreshold = parseFloat(process.env.AI_CONFIDENCE_THRESHOLD || '0.7');
        this.transferKeywords = (process.env.AI_TRANSFER_KEYWORDS || '').split(',').map(k => k.trim().toLowerCase());
        this.callLogModel = new CallLogModel();
        this.appointmentModel = new AppointmentModel();
    }

    async processQuery(userInput: string, callSid: string): Promise<AIResponse> {
        try {
            logger.info('Processing query with AI', { userInput, callSid });

            // Check for transfer keywords
            if (this.shouldTransferToHuman(userInput)) {
                await this.callLogModel.updateCallLog(callSid, {
                    intent: 'transfer_required',
                    aiHandled: false,
                    transferredToHuman: true
                });

                return {
                    message: 'I understand you need specialized assistance. Let me transfer you to our support team.',
                    intent: 'transfer',
                    confidence: 1.0,
                    needsTransfer: true,
                    requiresFollowUp: false
                };
            }

            // Classify intent
            const intent = await this.classifyIntent(userInput);

            let response: AIResponse;

            switch (intent.category) {
                case 'business_hours':
                    response = this.handleBusinessHours();
                    break;
                case 'appointment_booking':
                    response = await this.handleAppointmentBooking(userInput, callSid);
                    break;
                case 'appointment_inquiry':
                    response = await this.handleAppointmentInquiry(userInput);
                    break;
                case 'location':
                    response = this.handleLocationQuery();
                    break;
                case 'services':
                    response = this.handleServicesQuery();
                    break;
                default:
                    response = this.handleGeneralQuery(userInput, intent);
            }

            // Update call log
            await this.callLogModel.updateCallLog(callSid, {
                intent: intent.category,
                aiHandled: !response.needsTransfer,
                transcript: userInput
            });

            return response;

        } catch (error) {
            logger.error('Error processing query:', error);
            return {
                message: 'I apologize, but I am having trouble processing your request. Let me transfer you to our support team.',
                intent: 'error',
                confidence: 0,
                needsTransfer: true,
                requiresFollowUp: false
            };
        }
    }

    private async classifyIntent(text: string): Promise<{ category: string; confidence: number }> {
        const lowerText = text.toLowerCase();

        // Simple rule-based classification (can be replaced with ML model)
        const patterns = {
            business_hours: /what time|when open|hours|open today|close today/i,
            appointment_booking: /book|schedule|appointment|reserve|make an appointment/i,
            appointment_inquiry: /check.*appointment|my appointment|existing appointment/i,
            location: /where|address|location|directions|find you/i,
            services: /service|offer|do you provide|what do you do/i
        };

        for (const [category, pattern] of Object.entries(patterns)) {
            if (pattern.test(lowerText)) {
                return { category, confidence: 0.85 };
            }
        }

        return { category: 'general', confidence: 0.5 };
    }

    private shouldTransferToHuman(text: string): boolean {
        const lowerText = text.toLowerCase();
        return this.transferKeywords.some(keyword => lowerText.includes(keyword));
    }

    private handleBusinessHours(): AIResponse {
        const hours = process.env.BUSINESS_HOURS || 'Monday to Friday, 9 AM to 6 PM';

        return {
            message: `Our business hours are ${hours}. Is there anything else I can help you with?`,
            intent: 'business_hours',
            confidence: 1.0,
            needsTransfer: false,
            requiresFollowUp: true
        };
    }

    private async handleAppointmentBooking(userInput: string, callSid: string): Promise<AIResponse> {
        // Extract date and time from user input (simplified)
        const dateMatch = userInput.match(/tomorrow|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday/i);

        if (!dateMatch) {
            return {
                message: 'I would be happy to help you schedule an appointment. What day would work best for you?',
                intent: 'appointment_booking',
                confidence: 0.8,
                needsTransfer: false,
                requiresFollowUp: true
            };
        }

        const targetDate = this.parseDate(dateMatch[0]);
        const availableSlots = await this.appointmentModel.findAvailableSlots(targetDate);

        if (availableSlots.length === 0) {
            return {
                message: `I apologize, but we don't have any available slots for ${dateMatch[0]}. Would you like to check another day?`,
                intent: 'appointment_booking',
                confidence: 0.9,
                needsTransfer: false,
                requiresFollowUp: true
            };
        }

        const slotTimes = availableSlots.slice(0, 3).map(slot =>
            slot.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
        ).join(', ');

        return {
            message: `Great! We have the following slots available: ${slotTimes}. Which time works best for you?`,
            intent: 'appointment_booking',
            confidence: 0.9,
            needsTransfer: false,
            requiresFollowUp: true,
            data: { availableSlots }
        };
    }

    private async handleAppointmentInquiry(userInput: string): Promise<AIResponse> {
        // This would require phone number extraction
        return {
            message: 'I can help you check your appointment. May I have your phone number please?',
            intent: 'appointment_inquiry',
            confidence: 0.8,
            needsTransfer: false,
            requiresFollowUp: true
        };
    }

    private handleLocationQuery(): AIResponse {
        const locations = process.env.BUSINESS_LOCATIONS || '123 Main Street, City, State';

        return {
            message: `We are located at ${locations}. Would you like me to text you directions?`,
            intent: 'location',
            confidence: 1.0,
            needsTransfer: false,
            requiresFollowUp: true
        };
    }

    private handleServicesQuery(): AIResponse {
        const services = process.env.BUSINESS_SERVICES || 'various professional services';

        return {
            message: `We offer ${services}. Would you like more details about any specific service?`,
            intent: 'services',
            confidence: 1.0,
            needsTransfer: false,
            requiresFollowUp: true
        };
    }

    private handleGeneralQuery(text: string, intent: { category: string; confidence: number }): AIResponse {
        if (intent.confidence < this.confidenceThreshold) {
            return {
                message: 'I want to make sure I understand your question correctly. Could you please rephrase that, or would you like to speak with our support team?',
                intent: 'unclear',
                confidence: intent.confidence,
                needsTransfer: false,
                requiresFollowUp: true
            };
        }

        return {
            message: 'Thank you for your inquiry. Let me connect you with our support team who can better assist you.',
            intent: intent.category,
            confidence: intent.confidence,
            needsTransfer: true,
            requiresFollowUp: false
        };
    }

    private parseDate(dateString: string): Date {
        const today = new Date();
        const dayMap: { [key: string]: number } = {
            sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
            thursday: 4, friday: 5, saturday: 6
        };

        if (dateString.toLowerCase() === 'today') {
            return today;
        }

        if (dateString.toLowerCase() === 'tomorrow') {
            const tomorrow = new Date(today);
            tomorrow.setDate(today.getDate() + 1);
            return tomorrow;
        }

        const dayOfWeek = dayMap[dateString.toLowerCase()];
        if (dayOfWeek !== undefined) {
            const result = new Date(today);
            const daysUntil = (dayOfWeek + 7 - today.getDay()) % 7 || 7;
            result.setDate(today.getDate() + daysUntil);
            return result;
        }

        return today;
    }

    async generateSpeech(text: string, voiceId?: string): Promise<Buffer> {
        try {
            const response = await axios.post(
                `${this.elevenLabsApiUrl}/text-to-speech/${voiceId || process.env.ELEVENLABS_VOICE_ID}`,
                {
                    text,
                    model_id: process.env.ELEVENLABS_MODEL_ID || 'eleven_monolingual_v1',
                    voice_settings: {
                        stability: 0.5,
                        similarity_boost: 0.75
                    }
                },
                {
                    headers: {
                        'xi-api-key': this.elevenLabsApiKey,
                        'Content-Type': 'application/json'
                    },
                    responseType: 'arraybuffer'
                }
            );

            return Buffer.from(response.data);

        } catch (error) {
            logger.error('Error generating speech:', error);
            throw error;
        }
    }

    async transcribeAudio(audioBuffer: Buffer): Promise<string> {
        try {
            // ElevenLabs doesn't have direct transcription, but you can use their conversational AI
            // For transcription, you might want to use another service like Deepgram or OpenAI Whisper
            logger.info('Transcribing audio...');

            // Placeholder for actual transcription logic
            return '';

        } catch (error) {
            logger.error('Error transcribing audio:', error);
            throw error;
        }
    }
}

