import dotenv from "dotenv";
dotenv.config({ quiet: true });

import cors from "cors";
import express from "express";
import proxy from "express-http-proxy";
import helmet from "helmet";
import Redis from "ioredis";
import morgan from "morgan";
import { RateLimiterRedis } from "rate-limiter-flexible";

import errorHandler from "./middlewares/errorHandler.middleware.js";
import ErrorResponse from "./utils/ErrorResponse.util.js";
import logger from "./utils/logger.util.js";

const app = express();

const redisClient = new Redis(process.env.REDIS_URL);

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  logger.info(`Request body: ${JSON.stringify(req.body)}`);
  next();
});

const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "rateLimit",
  points: 10, // 10 requests
  duration: 60, // per 60 seconds
  blockDuration: 60, // block for 60 seconds
});

app.use(async (req, res, next) => {
  try {
    await rateLimiter.consume(req.ip);
    next();
  } catch {
    logger.warn("Rate limit exceeded");
    next(new ErrorResponse("Too many requests, please try again later", 429));
  }
});

app.use(
  "/v1/identity",
  proxy(process.env.IDENTITY_SERVICE_URL, {
    proxyReqPathResolver: (req) => {
      return req.originalUrl.replace(/^\/v1/, "/api");
    },

    proxyReqOptDecorator: (proxyReqOpts) => {
      proxyReqOpts.headers["content-type"] = "application/json";
      return proxyReqOpts;
    },

    userResDecorator: (proxyRes, proxyResData) => {
      logger.info("Response received from Identity Service");
      return proxyResData;
    },

    proxyErrorHandler: (err, res) => {
      logger.error(err.message);

      return res.status(502).json({
        success: false,
        message: "Identity service is unavailable",
      });
    },
  })
);

app.use(errorHandler);

app.listen(process.env.PORT, () => {
  logger.info(`API Gateway running on port ${process.env.PORT}`);
  console.log(`API Gateway running on port ${process.env.PORT}`);
});
