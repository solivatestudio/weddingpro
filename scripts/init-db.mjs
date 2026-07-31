import { neon } from '@neondatabase/serverless';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('DATABASE_URL environment variable is missing.');
  process.exit(1);
}

const sql = neon(databaseUrl);

async function main() {
  console.log('Initializing Neon database schema...');
  const schemaSql = fs.readFileSync(path.join(process.cwd(), 'neon_schema.sql'), 'utf-8');

  const queries = schemaSql
    .split(';')
    .map((q) => q.trim())
    .filter((q) => q.length > 0);

  for (const query of queries) {
    try {
      await sql.query(query);
    } catch (err) {
      console.error('Error executing query:', err);
    }
  }

  console.log('Neon database schema initialized successfully!');
}

main().catch(console.error);
