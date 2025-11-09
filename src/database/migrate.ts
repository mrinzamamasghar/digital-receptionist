import { Database } from './database';
import { logger } from '../utils/logger';
import dotenv from 'dotenv';

dotenv.config();

async function runMigrations() {
    try {
        logger.info('Starting database migrations...');

        const db = Database.getInstance();
        await db.initialize();

        logger.info('Migrations completed successfully');
        await db.close();
        process.exit(0);
    } catch (error) {
        logger.error('Migration failed:', error);
        process.exit(1);
    }
}

runMigrations();

