import { Database } from '../database/database';
import { v4 as uuidv4 } from 'uuid';

export interface Appointment {
    id: string;
    customerName: string;
    customerPhone: string;
    appointmentDate: Date;
    service: string;
    status: 'scheduled' | 'confirmed' | 'cancelled' | 'completed';
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateAppointmentDTO {
    customerName: string;
    customerPhone: string;
    appointmentDate: Date;
    service: string;
    notes?: string;
}

export class AppointmentModel {
    private db: Database;

    constructor() {
        this.db = Database.getInstance();
    }

    async create(data: CreateAppointmentDTO): Promise<Appointment> {
        const query = `
      INSERT INTO appointments (id, customer_name, customer_phone, appointment_date, service, notes)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

        const values = [
            uuidv4(),
            data.customerName,
            data.customerPhone,
            data.appointmentDate,
            data.service,
            data.notes || null
        ];

        const result = await this.db.query(query, values);
        return this.mapToAppointment(result.rows[0]);
    }

    async findById(id: string): Promise<Appointment | null> {
        const query = 'SELECT * FROM appointments WHERE id = $1';
        const result = await this.db.query(query, [id]);
        return result.rows[0] ? this.mapToAppointment(result.rows[0]) : null;
    }

    async findByPhone(phone: string): Promise<Appointment[]> {
        const query = `
      SELECT * FROM appointments 
      WHERE customer_phone = $1 
      ORDER BY appointment_date DESC
    `;
        const result = await this.db.query(query, [phone]);
        return result.rows.map(row => this.mapToAppointment(row));
    }

    async findAvailableSlots(date: Date): Promise<Date[]> {
        const query = `
      SELECT appointment_date 
      FROM appointments 
      WHERE DATE(appointment_date) = DATE($1) 
      AND status != 'cancelled'
    `;
        const result = await this.db.query(query, [date]);

        // Generate available slots (9 AM to 6 PM, every hour)
        const bookedSlots = result.rows.map(row => new Date(row.appointment_date).getHours());
        const availableSlots: Date[] = [];

        for (let hour = 9; hour < 18; hour++) {
            if (!bookedSlots.includes(hour)) {
                const slot = new Date(date);
                slot.setHours(hour, 0, 0, 0);
                availableSlots.push(slot);
            }
        }

        return availableSlots;
    }

    async updateStatus(id: string, status: Appointment['status']): Promise<Appointment | null> {
        const query = `
      UPDATE appointments 
      SET status = $1, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $2 
      RETURNING *
    `;
        const result = await this.db.query(query, [status, id]);
        return result.rows[0] ? this.mapToAppointment(result.rows[0]) : null;
    }

    async cancel(id: string): Promise<boolean> {
        const query = `
      UPDATE appointments 
      SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP 
      WHERE id = $1
    `;
        const result = await this.db.query(query, [id]);
        return result.rowCount ? result.rowCount > 0 : false;
    }

    private mapToAppointment(row: any): Appointment {
        return {
            id: row.id,
            customerName: row.customer_name,
            customerPhone: row.customer_phone,
            appointmentDate: new Date(row.appointment_date),
            service: row.service,
            status: row.status,
            notes: row.notes,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at)
        };
    }
}

