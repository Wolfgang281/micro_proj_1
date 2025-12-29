import UserModel from "../models/User.model.js";
import asyncHandler from "../utils/asyncHandler.util.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/jwt.util.js";
import logger from "../utils/logger.util.js";

export const registerController = asyncHandler(async (req, res, next) => {
  logger.info("Registering user...");
  const { username, email, password } = req.body;

  const user = await UserModel.create({ username, email, password });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });

  const accessToken = await generateAccessToken(user._id);
  const refreshToken = await generateRefreshToken(user._id);

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    maxAge: process.env.ACCESS_TOKEN_TTL,
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    maxAge: process.env.REFRESH_TOKEN_TTL,
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
    accessToken,
    refreshToken,
  });

  logger.info("User registered successfully", user._id);
});
