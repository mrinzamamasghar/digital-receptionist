import twilio from 'twilio';
import { logger } from '../utils/logger';

export class TwilioService {
    private client: twilio.Twilio;
    private accountSid: string;
    private authToken: string;
    private phoneNumber: string;

    constructor() {
        this.accountSid = process.env.TWILIO_ACCOUNT_SID || '';
        this.authToken = process.env.TWILIO_AUTH_TOKEN || '';
        this.phoneNumber = process.env.TWILIO_PHONE_NUMBER || '';
        this.client = twilio(this.accountSid, this.authToken);
    }

    async makeCall(to: string, url: string): Promise<any> {
        try {
            const call = await this.client.calls.create({
                to,
                from: this.phoneNumber,
                url,
                method: 'POST'
            });

            logger.info('Outbound call initiated', { callSid: call.sid, to });
            return call;

        } catch (error) {
            logger.error('Error making call:', error);
            throw error;
        }
    }

    async sendSMS(to: string, message: string): Promise<any> {
        try {
            const sms = await this.client.messages.create({
                body: message,
                to,
                from: this.phoneNumber
            });

            logger.info('SMS sent', { messageSid: sms.sid, to });
            return sms;

        } catch (error) {
            logger.error('Error sending SMS:', error);
            throw error;
        }
    }

    async getCallDetails(callSid: string): Promise<any> {
        try {
            const call = await this.client.calls(callSid).fetch();
            return call;

        } catch (error) {
            logger.error('Error fetching call details:', error);
            throw error;
        }
    }

    async getRecording(recordingSid: string): Promise<any> {
        try {
            const recording = await this.client.recordings(recordingSid).fetch();
            return recording;

        } catch (error) {
            logger.error('Error fetching recording:', error);
            throw error;
        }
    }

    async createQueue(name: string): Promise<any> {
        try {
            const queue = await this.client.queues.create({
                friendlyName: name
            });

            logger.info('Queue created', { queueSid: queue.sid, name });
            return queue;

        } catch (error) {
            logger.error('Error creating queue:', error);
            throw error;
        }
    }
}

