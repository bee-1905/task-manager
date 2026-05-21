/**
 * Creates the database named in DATABASE_URL if it does not exist.
 * Run from apps/api: node scripts/ensure-database.mjs
 * Requires DATABASE_URL in .env (connect to server; DB name is taken from the path).
 */
import "dotenv/config";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const parsed = new URL(url);
const dbName = parsed.pathname.replace(/^\//, "");
if (!dbName) {
  console.error("DATABASE_URL must include a database name");
  process.exit(1);
}

parsed.pathname = "/postgres";
const adminUrl = parsed.toString();

const client = new pg.Client({ connectionString: adminUrl });

try {
  await client.connect();
  const { rows } = await client.query(
    "SELECT 1 FROM pg_database WHERE datname = $1",
    [dbName],
  );
  if (rows.length > 0) {
    console.log(`Database "${dbName}" already exists`);
  } else {
    await client.query(`CREATE DATABASE "${dbName}"`);
    console.log(`Created database "${dbName}"`);
  }
} catch (err) {
  console.error("Failed to ensure database:", err.message);
  console.error("Update DATABASE_URL in apps/api/.env with your PostgreSQL user and password.");
  process.exit(1);
} finally {
  await client.end();
}
