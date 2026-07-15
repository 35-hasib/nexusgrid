const { Router } = require("express");
const asyncHandler = require("../../utils/asyncHandler");
const authenticate = require("../../middleware/authenticate");
const prisma = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");

const router = Router();

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        avatar: true,
        bio: true,
        location: true,
        timeCredits: true,
      },
    });
    res.json(users);
  })
);

router.get(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        name: true,
        avatar: true,
        bio: true,
        location: true,
        timeCredits: true,
        createdAt: true,
        services: true,
        reviewsReceived: {
          include: { reviewer: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (!user) throw ApiError.notFound("User not found");
    res.json(user);
  })
);

router.put(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const { name, bio, location, avatar } = req.body;
    const data = {};
    if (name) data.name = name;
    if (bio) data.bio = bio;
    if (location) data.location = location;
    if (avatar) data.avatar = avatar;

    const user = await prisma.user.update({
      where: { id: req.auth.userId },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        bio: true,
        location: true,
        timeCredits: true,
      },
    });
    res.json(user);
  })
);

module.exports = router;
