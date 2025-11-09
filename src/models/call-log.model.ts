import { Database } from '../database/database';
import { v4 as uuidv4 } from 'uuid';

export interface CallLog {
    id: string;
    callSid: string;
    fromNumber: string;
    toNumber: string;
    callStatus: string;
    callDuration?: number;
    recordingUrl?: string;
    transcript?: string;
    intent?: string;
    aiHandled: boolean;
    transferredToHuman: boolean;
    createdAt: Date;
}

export interface CreateCallLogDTO {
    callSid: string;
    fromNumber: string;
    toNumber: string;
    callStatus: string;
}

export class CallLogModel {
    private db: Database;

    constructor() {
        this.db = Database.getInstance();
    }

    async create(data: CreateCallLogDTO): Promise<CallLog> {
        const query = `
      INSERT INTO call_logs (id, call_sid, from_number, to_number, call_status)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

        const values = [
            uuidv4(),
            data.callSid,
            data.fromNumber,
            data.toNumber,
            data.callStatus
        ];

        const result = await this.db.query(query, values);
        return this.mapToCallLog(result.rows[0]);
    }

    async updateCallLog(callSid: string, updates: Partial<CallLog>): Promise<CallLog | null> {
        const fields: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        if (updates.callDuration !== undefined) {
            fields.push(`call_duration = $${paramIndex++}`);
            values.push(updates.callDuration);
        }
        if (updates.recordingUrl) {
            fields.push(`recording_url = $${paramIndex++}`);
            values.push(updates.recordingUrl);
        }
        if (updates.transcript) {
            fields.push(`transcript = $${paramIndex++}`);
            values.push(updates.transcript);
        }
        if (updates.intent) {
            fields.push(`intent = $${paramIndex++}`);
            values.push(updates.intent);
        }
        if (updates.aiHandled !== undefined) {
            fields.push(`ai_handled = $${paramIndex++}`);
            values.push(updates.aiHandled);
        }
        if (updates.transferredToHuman !== undefined) {
            fields.push(`transferred_to_human = $${paramIndex++}`);
            values.push(updates.transferredToHuman);
        }

        if (fields.length === 0) return null;

        values.push(callSid);
        const query = `
      UPDATE call_logs 
      SET ${fields.join(', ')} 
      WHERE call_sid = $${paramIndex}
      RETURNING *
    `;

        const result = await this.db.query(query, values);
        return result.rows[0] ? this.mapToCallLog(result.rows[0]) : null;
    }

    async findByCallSid(callSid: string): Promise<CallLog | null> {
        const query = 'SELECT * FROM call_logs WHERE call_sid = $1';
        const result = await this.db.query(query, [callSid]);
        return result.rows[0] ? this.mapToCallLog(result.rows[0]) : null;
    }

    async getCallStatistics(startDate: Date, endDate: Date): Promise<any> {
        const query = `
      SELECT 
        COUNT(*) as total_calls,
        COUNT(CASE WHEN ai_handled = true THEN 1 END) as ai_handled_calls,
        COUNT(CASE WHEN transferred_to_human = true THEN 1 END) as transferred_calls,
        AVG(call_duration) as avg_duration
      FROM call_logs
      WHERE created_at BETWEEN $1 AND $2
    `;

        const result = await this.db.query(query, [startDate, endDate]);
        return result.rows[0];
    }

    private mapToCallLog(row: any): CallLog {
        return {
            id: row.id,
            callSid: row.call_sid,
            fromNumber: row.from_number,
            toNumber: row.to_number,
            callStatus: row.call_status,
            callDuration: row.call_duration,
            recordingUrl: row.recording_url,
            transcript: row.transcript,
            intent: row.intent,
            aiHandled: row.ai_handled,
            transferredToHuman: row.transferred_to_human,
            createdAt: new Date(row.created_at)
        };
    }
}

