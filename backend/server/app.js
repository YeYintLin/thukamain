import express from "express";
import cors from "cors";
import aiRoutes from "./routes/ai_route.js";
import historyRoutes from "./routes/history_route.js";
import knowledgeRoutes from "./routes/knowledge_route.js";
import mongoose from "mongoose";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/techkhit";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

// ----------------------
// CORS Setup
// ----------------------
const allowedOrigins = new Set([
  "http://localhost:3000",
  "http://localhost:3030",
  "http://192.168.1.30:3030",
  ...(process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",").map(o => o.trim()).filter(Boolean)
    : [])
]);

function isOriginAllowed(origin) {
  if (!origin) return true; // allow server-side tools (no origin)
  if (allowedOrigins.has(origin)) return true;
  if (/^https:\/\/.+\.ngrok-free\.dev$/.test(origin)) return true;
  if (/^https:\/\/.+\.vercel\.app$/.test(origin)) return true;
  return false;
}

app.use(
  cors({
    origin: function (origin, callback) {
      if (process.env.NODE_ENV !== "production") {
        console.log("Incoming request from origin:", origin); // debug log
      }

      if (isOriginAllowed(origin)) return callback(null, true);

      callback(new Error("CORS policy: Origin not allowed"), false);
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  })
);

// ----------------------
// Middlewares
// ----------------------
app.use(express.json());

// Root route for testing
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// ----------------------
// API Routes
// ----------------------
app.use("/api/chat", aiRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/knowledge", knowledgeRoutes);

// Centralized error handler
app.use(errorHandler);

export default app;
