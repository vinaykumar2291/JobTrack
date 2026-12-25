const express = require("express");
const cors = require("cors");

const applicationRoutes = require("./routes/application.routes");

const app = express();

// Don't advertise that the server runs on Express
app.disable("x-powered-by");

// CORS: set CLIENT_URL to restrict access, e.g.
// CLIENT_URL=http://localhost:5173,https://myapp.com
// If it isn't set, all origins are allowed (fine for local development).
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((origin) => origin.trim())
  : "*";

// Middleware
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "JobTrack API is running",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use("/api/applications", applicationRoutes);

// 404: no route matched
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Central error handler (must be last and must keep all four arguments)
app.use((err, req, res, next) => {
  // If a response is already being sent, let Express finish handling it
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || err.status || 500;

  if (statusCode >= 500) {
    console.error(err);
  }

  let message = err.message;

  if (err.type === "entity.parse.failed") {
    message = "Invalid JSON in request body";
  } else if (statusCode >= 500) {
    // Don't leak internal details to the client
    message = "Internal server error";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
});

module.exports = app;