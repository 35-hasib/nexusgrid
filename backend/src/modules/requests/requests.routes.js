const { Router } = require("express");
const asyncHandler = require("../../utils/asyncHandler");
const authenticate = require("../../middleware/authenticate");
const requestsService = require("./requests.service");

const router = Router();

router.post(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const request = await requestsService.createRequest(req.auth.userId, req.body);
    res.status(201).json(request);
  })
);

router.get(
  "/received",
  authenticate,
  asyncHandler(async (req, res) => {
    const requests = await requestsService.getReceivedRequests(req.auth.userId);
    res.json(requests);
  })
);

router.get(
  "/sent",
  authenticate,
  asyncHandler(async (req, res) => {
    const requests = await requestsService.getSentRequests(req.auth.userId);
    res.json(requests);
  })
);

router.put(
  "/:id/accept",
  authenticate,
  asyncHandler(async (req, res) => {
    const request = await requestsService.acceptRequest(req.params.id, req.auth.userId);
    res.json(request);
  })
);

router.put(
  "/:id/complete",
  authenticate,
  asyncHandler(async (req, res) => {
    const request = await requestsService.completeRequest(req.params.id, req.auth.userId);
    res.json(request);
  })
);

router.put(
  "/:id/reject",
  authenticate,
  asyncHandler(async (req, res) => {
    const request = await requestsService.rejectRequest(req.params.id, req.auth.userId);
    res.json(request);
  })
);

module.exports = router;
