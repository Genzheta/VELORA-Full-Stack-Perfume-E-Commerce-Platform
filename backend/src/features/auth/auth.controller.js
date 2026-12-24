const authService = require('./auth.service');
const { env } = require('../../config/env');
const { sendSuccess } = require('../../utils/apiResponse');

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.nodeEnv === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body);
    return sendSuccess(res, result, 201);
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    res.cookie('velora_token', result.token, COOKIE_OPTIONS);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    await authService.logoutUser(req.user._id);
    res.clearCookie('velora_token', {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.nodeEnv === 'production',
    });
    return sendSuccess(res, { message: 'Signed out successfully.' }, 200);
  } catch (err) {
    return next(err);
  }
}

async function getMe(req, res, next) {
  try {
    return sendSuccess(res, { user: req.user.toSafeJSON() }, 200);
  } catch (err) {
    return next(err);
  }
}

async function updateMe(req, res, next) {
  try {
    const result = await authService.updateOwnProfile(req.user._id, req.body);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const result = await authService.listUsers(req.query);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

async function getUser(req, res, next) {
  try {
    const result = await authService.getUserById(req.params.id);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const result = await authService.adminUpdateUser(req.params.id, req.user._id, req.body);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

async function deactivateUser(req, res, next) {
  try {
    const result = await authService.deactivateUser(req.params.id, req.user._id);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateMe,
  listUsers,
  getUser,
  updateUser,
  deactivateUser,
};
