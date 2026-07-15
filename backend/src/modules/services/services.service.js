const prisma = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");

async function listServices(query, userId) {
  const { category, search, status } = query;
  const where = {};

  if (category) where.category = category;
  if (status) where.status = status;
  else where.status = "active";
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  return prisma.service.findMany({
    where,
    include: {
      provider: { select: { id: true, name: true, avatar: true, location: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

async function getServiceById(id) {
  const service = await prisma.service.findUnique({
    where: { id },
    include: {
      provider: { select: { id: true, name: true, avatar: true, bio: true, location: true, timeCredits: true } },
      requests: {
        include: { requester: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!service) throw ApiError.notFound("Service not found");
  return service;
}

async function createService(userId, data) {
  return prisma.service.create({
    data: {
      title: data.title,
      description: data.description,
      category: data.category,
      timeValue: parseInt(data.timeValue),
      imageUrl: data.imageUrl || null,
      providerId: userId,
    },
    include: {
      provider: { select: { id: true, name: true, avatar: true } },
    },
  });
}

async function updateService(id, userId, data) {
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound("Service not found");
  if (existing.providerId !== userId) throw ApiError.forbidden("Not authorized");

  const updateData = {};
  if (data.title) updateData.title = data.title;
  if (data.description) updateData.description = data.description;
  if (data.category) updateData.category = data.category;
  if (data.timeValue) updateData.timeValue = parseInt(data.timeValue);
  if (data.status) updateData.status = data.status;
  if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;

  return prisma.service.update({
    where: { id },
    data: updateData,
    include: {
      provider: { select: { id: true, name: true, avatar: true } },
    },
  });
}

async function deleteService(id, userId) {
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound("Service not found");
  if (existing.providerId !== userId) throw ApiError.forbidden("Not authorized");
  await prisma.service.delete({ where: { id } });
}

async function getMyServices(userId) {
  return prisma.service.findMany({
    where: { providerId: userId },
    include: { requests: true },
    orderBy: { createdAt: "desc" },
  });
}

module.exports = { listServices, getServiceById, createService, updateService, deleteService, getMyServices };
