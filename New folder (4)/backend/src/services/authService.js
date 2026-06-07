const User = require('../models/User');
const Token = require('../models/Token');
const { hashPassword, comparePassword } = require('../utils/hash');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('./tokenService');

const allowedRoles = ['user', 'restaurant', 'delivery', 'admin'];

const normalizeEmail = (email) => email.trim().toLowerCase();
const normalizePhone = (phone) => phone.replace(/[^\d+]/g, '');

const buildAuthResponse = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = await signRefreshToken(user);

  return {
    accessToken,
    refreshToken,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    user: {
      id: user.id,
      email: user.email,
      phone: user.phone,
      name: user.name,
      roles: user.roles,
      subscription: user.subscription
    }
  };
};

const register = async ({ name, email, phone, password, role }) => {
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);
  const existingEmail = await User.findOne({ email: normalizedEmail });
  const existingPhone = await User.findOne({ phone: normalizedPhone });

  if (existingPhone && (!existingEmail || existingPhone.id !== existingEmail.id)) {
    throw Object.assign(new Error('Phone number already registered'), { status: 409 });
  }

  if (existingEmail?.status === 'active') {
    throw Object.assign(new Error('Email already registered'), { status: 409 });
  }

  if (existingEmail) {
    existingEmail.name = name;
    existingEmail.phone = normalizedPhone;
    existingEmail.passwordHash = await hashPassword(password);
    existingEmail.roles = [allowedRoles.includes(role) ? role : 'user'];
    existingEmail.status = 'active';
    await existingEmail.save();

    return {
      userId: existingEmail.id,
      email: existingEmail.email,
      phone: existingEmail.phone,
      status: existingEmail.status,
      verified: true
    };
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name,
    email: normalizedEmail,
    phone: normalizedPhone,
    passwordHash,
    roles: [allowedRoles.includes(role) ? role : 'user'],
    status: 'active',
  });

  return { userId: user.id, email: user.email, phone: user.phone, status: user.status, verified: true };
};

const login = async ({ email, password }) => {
  const normalizedEmail = normalizeEmail(email);
  console.log("Login attempt for email:", normalizedEmail);
  
  const user = await User.findOne({ email: normalizedEmail });
  console.log("User found:", !!user);
  
  if (!user) {
    throw Object.assign(new Error('Invalid email or password'), { status: 401 });
  }
  
  if (user.status !== 'active') {
    throw Object.assign(new Error('Account is not active'), { status: 401 });
  }

  const isValid = await comparePassword(password, user.passwordHash);
  console.log("Password match:", isValid);
  
  if (!isValid) {
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }

  console.log("Generating JWT");
  return buildAuthResponse(user);
};

const verifyGoogleCredential = async (credential) => {
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw Object.assign(new Error('Google sign-in is not configured'), { status: 503 });
  }
  if (!credential) {
    throw Object.assign(new Error('Google credential required'), { status: 400 });
  }
  if (typeof fetch !== 'function') {
    throw Object.assign(new Error('Google sign-in requires Node.js fetch support'), { status: 500 });
  }

  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
  if (!response.ok) {
    throw Object.assign(new Error('Invalid Google credential'), { status: 401 });
  }

  const profile = await response.json();
  if (profile.aud !== clientId) {
    throw Object.assign(new Error('Google credential audience mismatch'), { status: 401 });
  }
  if (profile.email_verified !== 'true' && profile.email_verified !== true) {
    throw Object.assign(new Error('Google email is not verified'), { status: 401 });
  }

  return profile;
};

const googleLogin = async ({ credential }) => {
  const profile = await verifyGoogleCredential(credential);
  const normalizedEmail = profile.email.toLowerCase();
  let user = await User.findOne({ email: normalizedEmail });

  if (user) {
    if (!user.googleId) {
      user.googleId = profile.sub;
    }
    if (user.status !== 'active') {
      user.status = 'active';
    }
    await user.save();
  } else {
    user = await User.create({
      name: profile.name || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      googleId: profile.sub,
      roles: ['user'],
      status: 'active',
    });
  }

  return buildAuthResponse(user);
};

const refreshToken = async (token) => {
  if (!token) {
    throw Object.assign(new Error('Refresh token required'), { status: 400 });
  }

  const record = await verifyRefreshToken(token);
  const user = await User.findById(record.userId);
  if (!user || user.status !== 'active') {
    throw Object.assign(new Error('Refresh token invalid'), { status: 401 });
  }

  await Token.deleteOne({ _id: record._id });

  const accessToken = signAccessToken(user);
  const newRefreshToken = await signRefreshToken(user);

  return { accessToken, refreshToken: newRefreshToken, expiresIn: process.env.JWT_EXPIRES_IN || '15m' };
};

const getProfile = async (userId) => {
  const user = await User.findById(userId).select('-passwordHash -refreshTokens');
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }
  return user;
};

module.exports = { register, login, googleLogin, refreshToken, getProfile };
