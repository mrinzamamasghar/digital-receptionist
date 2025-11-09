import { Database } from './database';
import { logger } from '../utils/logger';
import dotenv from 'dotenv';

dotenv.config();

async function seedDatabase() {
    try {
        logger.info('Starting database seeding...');

        const db = Database.getInstance();
        await db.initialize();

        // Seed business hours
        logger.info('Seeding business hours...');
        const businessHours = [
            { day: 1, open: '09:00', close: '18:00', closed: false }, // Monday
            { day: 2, open: '09:00', close: '18:00', closed: false }, // Tuesday
            { day: 3, open: '09:00', close: '18:00', closed: false }, // Wednesday
            { day: 4, open: '09:00', close: '18:00', closed: false }, // Thursday
            { day: 5, open: '09:00', close: '18:00', closed: false }, // Friday
            { day: 6, open: '10:00', close: '16:00', closed: false }, // Saturday
            { day: 0, open: '00:00', close: '00:00', closed: true },  // Sunday
        ];

        for (const hours of businessHours) {
            await db.query(`
        INSERT INTO business_hours (day_of_week, open_time, close_time, is_closed)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT DO NOTHING
      `, [hours.day, hours.open, hours.close, hours.closed]);
        }

        logger.info('Database seeding completed successfully');
        await db.close();
        process.exit(0);
    } catch (error) {
        logger.error('Seeding failed:', error);
        process.exit(1);
    }
}

seedDatabase();

