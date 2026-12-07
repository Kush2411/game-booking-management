const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const logger = require("morgan");
const dotenv = require("dotenv");
const { connectDatabase } = require("./src/configs/dbConnection");
const router = require("./src/routes");
const serverless = require("serverless-http");

dotenv.config();

const dbName = process.env.DB_NAME;
const connectionString = process.env.DB_CONNECTION_STRING;

if (!connectionString || !dbName) {
  console.error("Connection String or Database Name not provided!");
  process.exit(1);
}

const app = express();

app.use(logger("dev"));
app.use(express.json({ limit: "350mb" }));
app.use(express.urlencoded({ extended: true, limit: "350mb" }));
app.use(cookieParser());

const allowedOrigins = process.env.CORS_ORIGIN?.split(",") || ["*"];
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes("*") ||
        allowedOrigins.includes(origin)
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use("/", router);

app.get("/hello", (req, res) => {
  res.status(200).json({ success: true, message: "hello...!" });
});

let isDbConnected = false;
const initializeDatabase = async () => {
  if (!isDbConnected) {
    try {
      await connectDatabase(dbName, connectionString);
      isDbConnected = true;
      console.log("Database connected successfully");
    } catch (error) {
      console.error("Error connecting to database:", error);
      throw error;
    }
  }
};

const handler = serverless(app, {
  request: (req, event, context) => {
    if (event.body && event.isBase64Encoded) {
      try {
        event.body = Buffer.from(event.body, "base64").toString("utf-8");
      } catch (err) {
        console.error("Base64 decode error:", err);
      }
    }

    if (event.body && typeof event.body === "string") {
      try {
        req.body = JSON.parse(event.body);
      } catch (err) {
        console.error("Invalid JSON body:", err);
        req.body = {};
      }
    }
  },
});

module.exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  await initializeDatabase();
  return handler(event, context);
};

if (process.env.NODE_ENV === "local") {
  const PORT = process.env.PORT || 5000;
  initializeDatabase()
    .then(() => {
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err) => {
      console.error("Failed to start server:", err);
      process.exit(1);
    });
}
