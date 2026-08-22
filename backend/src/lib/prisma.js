import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const { Pool } = pg;

// Create a pg Pool with the connection string
// Remove channel_binding param as it's not supported by node-pg
const connectionString = process.env.DATABASE_URL.replace(
  /&channel_binding=require/,
  ''
);

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export default prisma;
