// Import our PostgreSQL connection pool
import pool from "../config/db.js";

// Mark the function as async because querying a database takes time
export async function getHealthStatus(req, res) {
  try {
    // Ask PostgreSQL for its current timestamp to prove the connection works
    const result = await pool.query("SELECT NOW() AS current_time");

    // Return 200 OK along with the timestamp returned by PostgreSQL
    res.status(200).json({
      status: "ok",
      message: "Family Finance Manager API is running",
      database: "connected",
      dbTime: result.rows[0].current_time,
    });
  } catch (error) {
    // Log the real error in the terminal for debugging
    console.error("Database health check failed:", error.message);

    // Return 500 (Internal Server Error) without exposing sensitive DB details
    res.status(500).json({
      status: "error",
      message: "API is running, but database connection failed",
    });
  }
}