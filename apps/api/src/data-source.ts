import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { UserEntity } from './modules/users/entities/user.entity.js';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USER || 'allocast_user',
  password: process.env.DATABASE_PASSWORD || 'Alloc@st123',
  database: process.env.DATABASE_NAME || 'allocast',
  entities: [UserEntity],
  migrations: ['dist/migrations/*.js'],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
});
