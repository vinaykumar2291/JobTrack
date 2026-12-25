require("dotenv").config();

const http = require("http");

const app = require("./src/app");
const connectDB = require("./src/config/db");
const { disconnectDB } = connectDB;

const PORT = process.env.PORT || 5000;
const SHUTDOWN_TIMEOUT_MS = 10000;

const server = http.createServer(app);

// Stop accepting new requests, let active ones finish, then exit
const shutdown = (reason, exitCode = 0) => {
  console.log(`${reason} received. Shutting down...`);

  // Force exit if open connections never finish
  setTimeout(() => {
    console.error("Shutdown timed out. Forcing exit.");
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();

  server.close(async () => {
    console.log("Server closed.");

    try {
      await disconnectDB();
      process.exit(exitCode);
    } catch (error) {
      console.error("Error closing database:", error.message);
      process.exit(1);
    }
  });
};

const startServer = async () => {
  try {
    // Connect to the database before accepting requests
    await connectDB();

    // Handles startup problems such as the port already being in use
    server.on("error", (error) => {
      console.error("Server error:", error.message);
      process.exit(1);
    });

    server.listen(PORT, () => {
      console.log(`JobTrack server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

// Sent by Ctrl+C and by most hosting platforms when stopping the app
process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

// Last-resort safety nets for errors that were not handled elsewhere
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
  shutdown("unhandledRejection", 1);
});

process.on("uncaughtException", (error) => {
  // The process may be in a broken state, so exit immediately
  console.error("Uncaught exception:", error);
  process.exit(1);
});

startServer();