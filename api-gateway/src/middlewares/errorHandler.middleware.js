import logger from "../utils/logger.util.js";

const errorHandler = (err, req, res, next) => {
  logger.error(err.stack);

  if (err.code === 11000) {
    err.statusCode = 409;
    err.message = `${Object.keys(
      err.keyValue
    )[0].toUpperCase()} already <exists></exists>`;
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
};

export default errorHandler;
