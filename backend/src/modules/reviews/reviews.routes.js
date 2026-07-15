const { Router } = require("express");
const asyncHandler = require("../../utils/asyncHandler");
const authenticate = require("../../middleware/authenticate");
const prisma = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");

const router = Router();

router.post(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const { serviceRequestId, rating, comment } = req.body;
    if (!serviceRequestId || !rating) {
      throw ApiError.badRequest("Service request ID and rating are required");
    }

    const serviceRequest = await prisma.serviceRequest.findUnique({
      where: { id: serviceRequestId },
      include: { service: true, review: true },
    });
    if (!serviceRequest) throw ApiError.notFound("Service request not found");
    if (serviceRequest.status !== "completed") {
      throw ApiError.badRequest("Can only review completed requests");
    }
    if (serviceRequest.review) {
      throw ApiError.conflict("Review already exists");
    }

    const isRequester = serviceRequest.requesterId === req.auth.userId;
    const isProvider = serviceRequest.service.providerId === req.auth.userId;
    if (!isRequester && !isProvider) {
      throw ApiError.forbidden("Not authorized");
    }

    const revieweeId = isRequester
      ? serviceRequest.service.providerId
      : serviceRequest.requesterId;

    const review = await prisma.review.create({
      data: {
        serviceRequestId,
        reviewerId: req.auth.userId,
        revieweeId,
        rating: parseInt(rating),
        comment: comment || null,
      },
      include: {
        reviewer: { select: { id: true, name: true, avatar: true } },
      },
    });
    res.status(201).json(review);
  })
);

router.get(
  "/user/:userId",
  authenticate,
  asyncHandler(async (req, res) => {
    const reviews = await prisma.review.findMany({
      where: { revieweeId: req.params.userId },
      include: {
        reviewer: { select: { id: true, name: true, avatar: true } },
        serviceRequest: {
          include: { service: { select: { id: true, title: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(reviews);
  })
);

module.exports = router;
