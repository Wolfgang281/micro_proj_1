import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.util.js";
import logger from "../utils/logger.util.js";

export const connectDB = asyncHandler(async () => {
  await mongoose.connect(process.env.MONGODB_URL);
  console.log("Database connected");
  logger.info("Database connected");
});
