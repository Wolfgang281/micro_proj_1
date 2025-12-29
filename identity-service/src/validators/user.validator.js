import Joi from "joi";

export const registerUserSchema = Joi.object({
  username: Joi.string().required().min(3).max(20),
  email: Joi.string().required().email(),
  password: Joi.string().required().min(6),
});
