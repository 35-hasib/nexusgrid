const prisma = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { hashPassword, verifyPassword } = require("../../utils/password");
const { signToken } = require("../../utils/jwt");

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar: user.avatar,
    bio: user.bio,
    location: user.location,
    timeCredits: user.timeCredits,
    createdAt: user.createdAt,
  };
}

async function register({ email, name, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw ApiError.conflict("Email already registered");
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, name, password: passwordHash },
  });

  const token = signToken({ userId: user.id });
  return { token, user: publicUser(user) };
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw ApiError.unauthorized("Invalid credentials");
  }

  const valid = await verifyPassword(password, user.password);
  if (!valid) {
    throw ApiError.unauthorized("Invalid credentials");
  }

  const token = signToken({ userId: user.id });
  return { token, user: publicUser(user) };
}

async function getMe(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      avatar: true,
      bio: true,
      location: true,
      timeCredits: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw ApiError.notFound("User not found");
  }

  return user;
}

module.exports = { register, login, getMe, publicUser };
