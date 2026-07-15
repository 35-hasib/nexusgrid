const { Router } = require("express");
const authenticate = require("../middleware/authenticate");

const authRoutes = require("../modules/auth/auth.routes");
const userRoutes = require("../modules/users/users.routes");
const serviceRoutes = require("../modules/services/services.routes");
const requestRoutes = require("../modules/requests/requests.routes");
const transactionRoutes = require("../modules/transactions/transactions.routes");
const reviewRoutes = require("../modules/reviews/reviews.routes");

const router = Router();

router.use("/auth", authRoutes);

router.use(authenticate);

router.use("/users", userRoutes);
router.use("/services", serviceRoutes);
router.use("/requests", requestRoutes);
router.use("/transactions", transactionRoutes);
router.use("/reviews", reviewRoutes);

module.exports = router;
