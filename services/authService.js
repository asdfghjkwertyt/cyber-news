const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const AdminUser = require('../models/adminUser');
const RefreshToken = require('../models/refreshToken');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const REFRESH_TOKEN_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30);
const REFRESH_TOKEN_EXPIRES_IN_SECONDS = REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60;

exports.hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

exports.verifyPassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};

exports.createToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

exports.verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};

exports.createRefreshToken = async (user) => {
  const token = crypto.randomBytes(64).toString('hex');
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_IN_SECONDS * 1000);

  const refreshToken = new RefreshToken({
    userId: user._id,
    token,
    expiresAt,
  });

  await refreshToken.save();
  return { token, expiresAt };
};

exports.verifyRefreshToken = async (token) => {
  const record = await RefreshToken.findOne({ token }).exec();
  if (!record) {
    throw new Error('Invalid refresh token');
  }

  if (record.expiresAt < new Date()) {
    await RefreshToken.deleteOne({ token }).exec();
    throw new Error('Refresh token expired');
  }

  return record;
};

exports.revokeRefreshToken = async (token) => {
  return RefreshToken.deleteOne({ token }).exec();
};

exports.findByUsername = (username) => {
  return AdminUser.findOne({ username }).exec();
};

exports.findById = (id) => {
  return AdminUser.findById(id).exec();
};

exports.createAdminUser = async (username, password, role = 'admin') => {
  const passwordHash = await exports.hashPassword(password);
  const user = new AdminUser({ username, passwordHash, role });
  return user.save();
};
