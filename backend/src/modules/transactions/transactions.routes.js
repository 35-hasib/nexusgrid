const { Router } = require("express");
const asyncHandler = require("../../utils/asyncHandler");
const authenticate = require("../../middleware/authenticate");
const prisma = require("../../config/prisma");

const router = Router();

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const transactions = await prisma.transaction.findMany({
      where: {
        OR: [{ senderId: req.auth.userId }, { receiverId: req.auth.userId }],
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } },
        serviceRequest: {
          include: { service: { select: { id: true, title: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(transactions);
  })
);

module.exports = router;
