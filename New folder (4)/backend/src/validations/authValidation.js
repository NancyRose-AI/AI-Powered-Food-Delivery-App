const Joi = require('joi');

const register = Joi.object({
  name: Joi.string().required().min(2).max(50),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).required(),
  password: Joi.string().required().min(8),
  role: Joi.string().valid('user', 'restaurant', 'delivery', 'admin').default('user'),
});

const login = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const googleLogin = Joi.object({
  credential: Joi.string().required(),
});

module.exports = { register, login, googleLogin };
