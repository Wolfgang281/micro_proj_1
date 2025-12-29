import CustomError from "../utils/ErrorResponse.util.js";

export const validateBody = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
    });

    if (error) {
      const message = error.details.map((detail) => detail.message).join(", ");

      return next(new CustomError(message, 400));
    }

    req.body = value;
    next();
  };
};

// export const validateParams = (schema) => {
//   return (req, res, next) => {
//     const { error, value } = schema.validate(req.params, {
//       abortEarly: false,
//     });

//     if (error) {
//       const message = error.details.map((detail) => detail.message).join(", ");

//       return next(new CustomError(message, 400));
//     }

//     req.params = value;
//     next();
//   };
// };
