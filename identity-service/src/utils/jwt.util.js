import jwt from "jsonwebtoken";
import RefreshTokenModel from "../models/RefreshToken.model.js";
import asyncHandler from "./asyncHandler.util.js";

export const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: Number(process.env.ACCESS_TOKEN_TTL),
  });
};

export const generateRefreshToken = asyncHandler(async (userId) => {
  let token = jwt.sign({ userId }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: Number(process.env.REFRESH_TOKEN_TTL),
  });

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await RefreshTokenModel.create({ token, user: userId, expiresAt });
  return token;
});
