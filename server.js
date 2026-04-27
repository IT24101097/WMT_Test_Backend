import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import itemRoutes from "./routes/itemRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Item Manager API is running..." });
});

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI;

const hasMongoUri =
  MONGO_URI &&
  !MONGO_URI.includes("<username>") &&
  !MONGO_URI.includes("<password>");

const requireDatabase = (req, res, next) => {
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  return res.status(503).json({
    message:
      "Database is not connected. Update MONGO_URI in backend/.env with your real MongoDB Atlas connection string.",
  });
};

app.use("/api/items", requireDatabase, itemRoutes);

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Stop the other backend server or set a different PORT in backend/.env.`
    );
    process.exit(1);
  }

  console.error("Server startup error:", error.message);
  process.exit(1);
});

if (
  !MONGO_URI ||
  MONGO_URI.includes("<username>") ||
  MONGO_URI.includes("<password>")
) {
  console.warn(
    "MongoDB not connected: update MONGO_URI in backend/.env with your real MongoDB Atlas connection string."
  );
} else if (hasMongoUri) {
  mongoose
    .connect(MONGO_URI)
    .then(() => {
      console.log("MongoDB connected");
    })
    .catch((error) => {
      console.error("Database connection error:", error.message);
    });
}
