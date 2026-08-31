import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig = registerAs(
  'database',
  (): TypeOrmModuleOptions => ({
    type: 'postgres',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    username: process.env.DATABASE_USER || 'allocast_user',
    password: process.env.DATABASE_PASSWORD || 'Alloc@st123',
    database: process.env.DATABASE_NAME || 'allocast',
    autoLoadEntities: true,
    synchronize: false, // Strict migration-only schema changes as per guidelines
    logging: process.env.NODE_ENV === 'development',
  }),
);
