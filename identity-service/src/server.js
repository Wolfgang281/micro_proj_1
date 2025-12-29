import dotenv from "dotenv";
dotenv.config();

import cors from "cors";
import express from "express";
import helmet from "helmet";
import Redis from "ioredis";
import { RateLimiterRedis } from "rate-limiter-flexible";

import { connectDB } from "./config/database.config.js";
import errorHandler from "./middlewares/errorHandler.middleware.js";
import identityRouter from "./routes/identity.route.js";
import ErrorResponse from "./utils/ErrorResponse.util.js";
import logger from "./utils/logger.util.js";

connectDB();

const redisClient = new Redis(process.env.REDIS_URL);

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  logger.info(`Request body: ${JSON.stringify(req.body)}`);
  next();
});

// ✅ Redis-based Rate Limiter (correct middleware usage)
const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "rateLimit",
  points: 10, // 10 requests
  duration: 60, // per 60 seconds
  blockDuration: 60, // block for 60 seconds if exceeded
});

app.use(async (req, res, next) => {
  try {
    await rateLimiter.consume(req.ip);
    next();
  } catch (err) {
    logger.warn("Rate limit exceeded");
    next(new ErrorResponse("Too many requests, please try again later", 429));
  }
});

app.use("/api/identity", identityRouter);

app.use(errorHandler);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
  logger.info(`Identity service running on port ${process.env.PORT}`);
});

process.on("unhandledRejection", (reason, promise) => {
  logger.error(`Unhandled Rejection at: ${promise} reason: ${reason}`);
  process.exit(1);
});
