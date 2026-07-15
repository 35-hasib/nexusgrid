const prisma = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");

async function createRequest(userId, { serviceId, message }) {
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) throw ApiError.notFound("Service not found");
  if (service.providerId === userId) {
    throw ApiError.badRequest("Cannot request your own service");
  }

  return prisma.serviceRequest.create({
    data: {
      serviceId,
      requesterId: userId,
      message: message || null,
    },
    include: {
      service: true,
      requester: { select: { id: true, name: true, avatar: true } },
    },
  });
}

async function getReceivedRequests(userId) {
  return prisma.serviceRequest.findMany({
    where: { service: { providerId: userId } },
    include: {
      service: { select: { id: true, title: true, timeValue: true } },
      requester: { select: { id: true, name: true, avatar: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

async function getSentRequests(userId) {
  return prisma.serviceRequest.findMany({
    where: { requesterId: userId },
    include: {
      service: {
        select: { id: true, title: true, timeValue: true },
        include: { provider: { select: { id: true, name: true, avatar: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

async function acceptRequest(requestId, userId) {
  const serviceRequest = await prisma.serviceRequest.findUnique({
    where: { id: requestId },
    include: { service: true },
  });
  if (!serviceRequest) throw ApiError.notFound("Request not found");
  if (serviceRequest.service.providerId !== userId) {
    throw ApiError.forbidden("Not authorized");
  }

  return prisma.serviceRequest.update({
    where: { id: requestId },
    data: { status: "accepted" },
    include: {
      service: true,
      requester: { select: { id: true, name: true, avatar: true } },
    },
  });
}

async function completeRequest(requestId, userId) {
  const serviceRequest = await prisma.serviceRequest.findUnique({
    where: { id: requestId },
    include: { service: true },
  });
  if (!serviceRequest) throw ApiError.notFound("Request not found");

  const isProvider = serviceRequest.service.providerId === userId;
  const isRequester = serviceRequest.requesterId === userId;
  if (!isProvider && !isRequester) throw ApiError.forbidden("Not authorized");

  const updated = await prisma.serviceRequest.update({
    where: { id: requestId },
    data: { status: "completed" },
  });

  if (isRequester) {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: serviceRequest.requesterId },
        data: { timeCredits: { decrement: serviceRequest.service.timeValue } },
      });
      await tx.user.update({
        where: { id: serviceRequest.service.providerId },
        data: { timeCredits: { increment: serviceRequest.service.timeValue } },
      });
      await tx.transaction.create({
        data: {
          amount: serviceRequest.service.timeValue,
          senderId: serviceRequest.requesterId,
          receiverId: serviceRequest.service.providerId,
          serviceRequestId: requestId,
        },
      });
    });
  }

  return updated;
}

async function rejectRequest(requestId, userId) {
  const serviceRequest = await prisma.serviceRequest.findUnique({
    where: { id: requestId },
    include: { service: true },
  });
  if (!serviceRequest) throw ApiError.notFound("Request not found");
  if (serviceRequest.service.providerId !== userId) {
    throw ApiError.forbidden("Not authorized");
  }

  return prisma.serviceRequest.update({
    where: { id: requestId },
    data: { status: "rejected" },
  });
}

module.exports = { createRequest, getReceivedRequests, getSentRequests, acceptRequest, completeRequest, rejectRequest };
