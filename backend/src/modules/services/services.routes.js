const { Router } = require("express");
const asyncHandler = require("../../utils/asyncHandler");
const authenticate = require("../../middleware/authenticate");
const servicesService = require("./services.service");

const router = Router();

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const services = await servicesService.listServices(req.query, req.auth.userId);
    res.json(services);
  })
);

router.get(
  "/mine/all",
  authenticate,
  asyncHandler(async (req, res) => {
    const services = await servicesService.getMyServices(req.auth.userId);
    res.json(services);
  })
);

router.get(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    const service = await servicesService.getServiceById(req.params.id);
    res.json(service);
  })
);

router.post(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const service = await servicesService.createService(req.auth.userId, req.body);
    res.status(201).json(service);
  })
);

router.put(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    const service = await servicesService.updateService(req.params.id, req.auth.userId, req.body);
    res.json(service);
  })
);

router.delete(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    await servicesService.deleteService(req.params.id, req.auth.userId);
    res.json({ message: "Service deleted" });
  })
);

module.exports = router;
