import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to initialize the database");
  }

  const migrationPath = path.join(process.cwd(), "migrations", "001_init.sql");
  const sql = await readFile(migrationPath, "utf8");
  const connection = await mysql.createConnection(process.env.DATABASE_URL);

  try {
    for (const statement of splitSqlStatements(sql)) {
      await connection.query(statement);
    }
  } finally {
    await connection.end();
  }

  console.log("Database schema initialized");
}

function splitSqlStatements(sql: string): string[] {
  return sql
    .split(/;\s*\n/)
    .map((statement) => statement.trim())
    .filter(Boolean);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
