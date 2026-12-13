import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  createCheckoutSession,
  verifyCheckoutSession,
} from "../controllers/stripeController.js";

const router = express.Router();

router.post(
  "/create-checkout-session",
  protect,
  createCheckoutSession
);

router.get(
  "/verify-session",
  protect,
  verifyCheckoutSession
);

export default router;