// Import the configured Express app (ES Modules require the .js extension)
import app from "./app.js";

// Use the PORT from environment variables if set, otherwise default to 3000
const PORT = process.env.PORT || 3000;

// Start the HTTP server and listen for incoming requests on PORT
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});