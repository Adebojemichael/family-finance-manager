// Import the default export from pg (safest pattern in ES Modules)
import pg from "pg";

// Extract the Pool class from pg to manage reusable database connections
const { Pool } = pg;

// Create a connection pool using the DATABASE_URL loaded from .env
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Export the pool so controllers and services can run SQL queries
export default pool;