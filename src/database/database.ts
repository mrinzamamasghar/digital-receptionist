import { Pool, PoolClient, QueryResult } from 'pg';
import { logger } from '../utils/logger';

export class Database {
    private static instance: Database;
    private pool: Pool;

    private constructor() {
        this.pool = new Pool({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432'),
            database: process.env.DB_NAME || 'digital_receptionist',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD,
            max: 20,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 2000,
        });

        this.pool.on('error', (err) => {
            logger.error('Unexpected database error:', err);
        });
    }

    public static getInstance(): Database {
        if (!Database.instance) {
            Database.instance = new Database();
        }
        return Database.instance;
    }

    public async initialize(): Promise<void> {
        try {
            const client = await this.pool.connect();
            await client.query('SELECT NOW()');
            client.release();
            logger.info('Database connection established');
            await this.runMigrations();
        } catch (error) {
            logger.error('Database initialization failed:', error);
            throw error;
        }
    }

    public async query(text: string, params?: any[]): Promise<QueryResult> {
        const start = Date.now();
        try {
            const result = await this.pool.query(text, params);
            const duration = Date.now() - start;
            logger.debug('Executed query', { text, duration, rows: result.rowCount });
            return result;
        } catch (error) {
            logger.error('Query error:', { text, params, error });
            throw error;
        }
    }

    public async getClient(): Promise<PoolClient> {
        return await this.pool.connect();
    }

    public async close(): Promise<void> {
        await this.pool.end();
        logger.info('Database connection closed');
    }

    private async runMigrations(): Promise<void> {
        try {
            // Create tables if they don't exist
            await this.query(`
        CREATE TABLE IF NOT EXISTS appointments (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          customer_name VARCHAR(255) NOT NULL,
          customer_phone VARCHAR(50) NOT NULL,
          appointment_date TIMESTAMP NOT NULL,
          service VARCHAR(255) NOT NULL,
          status VARCHAR(50) DEFAULT 'scheduled',
          notes TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

            await this.query(`
        CREATE TABLE IF NOT EXISTS call_logs (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          call_sid VARCHAR(255) UNIQUE NOT NULL,
          from_number VARCHAR(50) NOT NULL,
          to_number VARCHAR(50) NOT NULL,
          call_status VARCHAR(50),
          call_duration INTEGER,
          recording_url TEXT,
          transcript TEXT,
          intent VARCHAR(255),
          ai_handled BOOLEAN DEFAULT false,
          transferred_to_human BOOLEAN DEFAULT false,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

            await this.query(`
        CREATE TABLE IF NOT EXISTS business_hours (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          day_of_week INTEGER NOT NULL,
          open_time TIME NOT NULL,
          close_time TIME NOT NULL,
          is_closed BOOLEAN DEFAULT false,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

            await this.query(`
        CREATE TABLE IF NOT EXISTS ai_analytics (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          call_sid VARCHAR(255) NOT NULL,
          query_type VARCHAR(100),
          confidence_score DECIMAL(3, 2),
          response_time_ms INTEGER,
          success BOOLEAN,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

            logger.info('Database migrations completed successfully');
        } catch (error) {
            logger.error('Migration error:', error);
            throw error;
        }
    }
}

