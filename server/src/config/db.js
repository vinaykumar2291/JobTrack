const dns = require("node:dns");
const mongoose = require("mongoose");

// Use Google DNS so the MongoDB Atlas SRV lookup works on networks
// whose default DNS fails to resolve it
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Log changes to the connection after startup
mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB disconnected");
});

mongoose.connection.on("reconnected", () => {
  console.log("MongoDB reconnected");
});

mongoose.connection.on("error", (error) => {
  console.error("MongoDB error:", error.message);
});

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Add it to your .env file.");
  }

  // Errors are passed to server.js, which decides what to do
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log("MongoDB connected successfully");
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  console.log("MongoDB connection closed");
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;