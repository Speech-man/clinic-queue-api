'use strict';

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { conflict, unauthorized, notFound } = require('../utils/errors');

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, isActive: user.isActive };
}

async function register({ name, email, password }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw conflict('An account with that email already exists');
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role: 'patient' });
  return { user: publicUser(user), token: signToken(user) };
}

async function login({ email, password }) {
  const user = await User.findOne({ where: { email } });
  if (!user || !user.isActive) throw unauthorized('Invalid email or password');
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw unauthorized('Invalid email or password');
  return { user: publicUser(user), token: signToken(user) };
}

async function getMe(userId) {
  const user = await User.findByPk(userId);
  if (!user) throw notFound('User not found');
  return publicUser(user);
}

module.exports = { register, login, getMe, publicUser };