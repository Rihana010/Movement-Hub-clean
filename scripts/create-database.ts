// Creates the database named in DATABASE_URL if it does not exist yet.
// Connects to the server's "postgres" maintenance database to do so.
import "dotenv/config";
import { Client } from "pg";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required; copy .env.example to .env first.");
  }

  const target = new URL(databaseUrl);
  const databaseName = decodeURIComponent(target.pathname.replace(/^\//, ""));
  if (!databaseName) {
    throw new Error("DATABASE_URL does not name a database.");
  }

  const maintenance = new URL(databaseUrl);
  maintenance.pathname = "/postgres";

  const client = new Client({ connectionString: maintenance.toString() });
  await client.connect();

  try {
    const result = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [databaseName]
    );

    if (result.rowCount === 0) {
      await client.query(`CREATE DATABASE ${client.escapeIdentifier(databaseName)}`);
      console.log(`Created database: ${databaseName}`);
    } else {
      console.log(`Database already exists: ${databaseName}`);
    }
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Failed to create database:", error);
  process.exit(1);
});
