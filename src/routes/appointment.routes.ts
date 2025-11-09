import { Router } from 'express';
import { AppointmentController } from '../controllers/appointment.controller';

const router = Router();
const appointmentController = new AppointmentController();

router.post('/', appointmentController.createAppointment.bind(appointmentController));
router.get('/:id', appointmentController.getAppointment.bind(appointmentController));
router.get('/phone/:phone', appointmentController.getAppointmentsByPhone.bind(appointmentController));
router.get('/slots/:date', appointmentController.getAvailableSlots.bind(appointmentController));
router.patch('/:id/status', appointmentController.updateAppointmentStatus.bind(appointmentController));
router.delete('/:id', appointmentController.cancelAppointment.bind(appointmentController));

export { router as appointmentRoutes };

