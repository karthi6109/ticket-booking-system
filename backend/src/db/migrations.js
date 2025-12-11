import fs from "fs"
import path from "path"
import pool from "./connection.js"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function migrate() {
  try {
    const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8")
    await pool.query(schema)
    console.log("Database schema created successfully")
    process.exit(0)
  } catch (error) {
    console.error("Migration failed:", error)
    process.exit(1)
  }
}

migrate()
