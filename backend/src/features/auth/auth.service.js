const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const { env } = require('../../config/env');
const { AppError } = require('../../utils/apiResponse');

function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      sv: user.sessionVersion,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', {
      statusCode: 409,
      code: 'EMAIL_EXISTS',
      details: [{ field: 'email', message: 'Email is already registered.' }],
    });
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'customer',
    isActive: true,
    sessionVersion: 0,
  });

  return { user: user.toSafeJSON() };
}

async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid email or password.', {
      statusCode: 401,
      code: 'INVALID_CREDENTIALS',
    });
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError('Invalid email or password.', {
      statusCode: 401,
      code: 'INVALID_CREDENTIALS',
    });
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Please contact an administrator.', {
      statusCode: 403,
      code: 'ACCOUNT_DEACTIVATED',
    });
  }

  const token = signAuthToken(user);
  return {
    user: user.toSafeJSON(),
    token,
  };
}

async function logoutUser(userId) {
  await User.findByIdAndUpdate(userId, { $inc: { sessionVersion: 1 } });
}

async function updateOwnProfile(userId, { name }) {
  const user = await User.findByIdAndUpdate(
    userId,
    { name: name.trim() },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new AppError('User account not found.', {
      statusCode: 404,
      code: 'USER_NOT_FOUND',
    });
  }

  return { user: user.toSafeJSON() };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function listUsers({ page = 1, limit = 10, q = '', role = '', isActive = '' }) {
  const filter = {};

  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  if (role === 'customer' || role === 'admin') {
    filter.role = role;
  }

  if (isActive === 'true') {
    filter.isActive = true;
  } else if (isActive === 'false') {
    filter.isActive = false;
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    items: users.map((u) => u.toSafeJSON()),
    total,
    page,
    limit,
  };
}

async function getUserById(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', {
      statusCode: 404,
      code: 'USER_NOT_FOUND',
    });
  }
  return { user: user.toSafeJSON() };
}

async function adminUpdateUser(targetUserId, actorUserId, updates) {
  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new AppError('User not found.', {
      statusCode: 404,
      code: 'USER_NOT_FOUND',
    });
  }

  const isSelf = targetUser._id.toString() === actorUserId.toString();
  if (isSelf) {
    if (updates.isActive === false) {
      throw new AppError('Administrators cannot deactivate their own account.', {
        statusCode: 409,
        code: 'SELF_MODIFICATION_DENIED',
      });
    }
    if (updates.role && updates.role !== 'admin') {
      throw new AppError('Administrators cannot remove their own admin role.', {
        statusCode: 409,
        code: 'SELF_MODIFICATION_DENIED',
      });
    }
  }

  let shouldRevokeSessions = false;

  if (typeof updates.name === 'string') {
    targetUser.name = updates.name.trim();
  }

  if (updates.role && updates.role !== targetUser.role) {
    targetUser.role = updates.role;
    shouldRevokeSessions = true;
  }

  if (typeof updates.isActive === 'boolean' && updates.isActive !== targetUser.isActive) {
    targetUser.isActive = updates.isActive;
    if (!updates.isActive) {
      shouldRevokeSessions = true;
    }
  }

  if (shouldRevokeSessions) {
    targetUser.sessionVersion += 1;
  }

  await targetUser.save();
  return { user: targetUser.toSafeJSON() };
}

async function deactivateUser(targetUserId, actorUserId) {
  if (targetUserId.toString() === actorUserId.toString()) {
    throw new AppError('Administrators cannot deactivate their own account.', {
      statusCode: 409,
      code: 'SELF_MODIFICATION_DENIED',
    });
  }

  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found.', {
      statusCode: 404,
      code: 'USER_NOT_FOUND',
    });
  }

  if (user.isActive) {
    user.isActive = false;
    user.sessionVersion += 1;
    await user.save();
  }

  return { user: user.toSafeJSON() };
}

module.exports = {
  signAuthToken,
  registerUser,
  loginUser,
  logoutUser,
  updateOwnProfile,
  listUsers,
  getUserById,
  adminUpdateUser,
  deactivateUser,
};
