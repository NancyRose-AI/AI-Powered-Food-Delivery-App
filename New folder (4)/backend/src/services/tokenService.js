const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Token = require('../models/Token');

const signAccessToken = (user) => {
  const payload = { sub: user.id, email: user.email, roles: user.roles };
  return jwt.sign(payload, process.env.JWT_SECRET, { 
    expiresIn: process.env.JWT_EXPIRES_IN || process.env.JWT_EXPIRY || '15m' 
  });
};

const signRefreshToken = async (user) => {
  const token = crypto.randomBytes(40).toString('hex');
  const expiresAt = new Date(Date.now() + parseDuration(process.env.REFRESH_TOKEN_EXPIRES_IN || '7d'));
  
  await Token.create({
    token,
    userId: user.id,
    type: 'refresh',
    expiresAt
  });
  
  return token;
};

const verifyRefreshToken = async (token) => {
  const record = await Token.findOne({ token, type: 'refresh' });
  if (!record || record.isExpired() || record.consumed) {
    throw Object.assign(new Error('Invalid or expired refresh token'), { status: 401 });
  }
  return record;
};

const parseDuration = (value) => {
  const duration = parseInt(value);
  if (value.endsWith('d')) return duration * 24 * 60 * 60 * 1000;
  if (value.endsWith('h')) return duration * 60 * 60 * 1000;
  if (value.endsWith('m')) return duration * 60 * 1000;
  return duration;
};

module.exports = { signAccessToken, signRefreshToken, verifyRefreshToken };
