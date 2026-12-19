import expenseRoutes from "./routes/expenseRoutes.js";
import accommodationRoutes from "./routes/accommodationRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import settlementRoutes from "./routes/settlementRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import connectDB, { getIndexingStatus } from "./config/db.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/accommodations", accommodationRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/settlements", settlementRoutes);
app.use("/api/dashboard", dashboardRoutes);
// Health check API
app.get("/api/health", (req, res) => {
  const indexing = getIndexingStatus();
  const databaseStatus =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  res.status(200).json({
    success: true,
    message: "RentMate API is running",
    database: databaseStatus,
    indexing,
  });
});

// Start server after connecting to MongoDB
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
