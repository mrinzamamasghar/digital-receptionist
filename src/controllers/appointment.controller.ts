import { Request, Response } from 'express';
import { AppointmentModel, CreateAppointmentDTO } from '../models/appointment.model';
import { logger } from '../utils/logger';
import { createError } from '../middleware/error-handler';

export class AppointmentController {
    private appointmentModel: AppointmentModel;

    constructor() {
        this.appointmentModel = new AppointmentModel();
    }

    async createAppointment(req: Request, res: Response): Promise<void> {
        try {
            const appointmentData: CreateAppointmentDTO = {
                customerName: req.body.customerName,
                customerPhone: req.body.customerPhone,
                appointmentDate: new Date(req.body.appointmentDate),
                service: req.body.service,
                notes: req.body.notes
            };

            const appointment = await this.appointmentModel.create(appointmentData);

            logger.info('Appointment created', { appointmentId: appointment.id });

            res.status(201).json({
                success: true,
                data: appointment
            });

        } catch (error) {
            logger.error('Error creating appointment:', error);
            throw createError('Failed to create appointment', 500);
        }
    }

    async getAppointment(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const appointment = await this.appointmentModel.findById(id);

            if (!appointment) {
                throw createError('Appointment not found', 404);
            }

            res.status(200).json({
                success: true,
                data: appointment
            });

        } catch (error) {
            logger.error('Error getting appointment:', error);
            throw error;
        }
    }

    async getAppointmentsByPhone(req: Request, res: Response): Promise<void> {
        try {
            const { phone } = req.params;
            const appointments = await this.appointmentModel.findByPhone(phone);

            res.status(200).json({
                success: true,
                data: appointments
            });

        } catch (error) {
            logger.error('Error getting appointments by phone:', error);
            throw createError('Failed to get appointments', 500);
        }
    }

    async getAvailableSlots(req: Request, res: Response): Promise<void> {
        try {
            const { date } = req.params;
            const targetDate = new Date(date);
            const slots = await this.appointmentModel.findAvailableSlots(targetDate);

            res.status(200).json({
                success: true,
                data: slots
            });

        } catch (error) {
            logger.error('Error getting available slots:', error);
            throw createError('Failed to get available slots', 500);
        }
    }

    async updateAppointmentStatus(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const { status } = req.body;

            const appointment = await this.appointmentModel.updateStatus(id, status);

            if (!appointment) {
                throw createError('Appointment not found', 404);
            }

            logger.info('Appointment status updated', { appointmentId: id, status });

            res.status(200).json({
                success: true,
                data: appointment
            });

        } catch (error) {
            logger.error('Error updating appointment status:', error);
            throw error;
        }
    }

    async cancelAppointment(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const success = await this.appointmentModel.cancel(id);

            if (!success) {
                throw createError('Appointment not found', 404);
            }

            logger.info('Appointment cancelled', { appointmentId: id });

            res.status(200).json({
                success: true,
                message: 'Appointment cancelled successfully'
            });

        } catch (error) {
            logger.error('Error cancelling appointment:', error);
            throw error;
        }
    }
}

