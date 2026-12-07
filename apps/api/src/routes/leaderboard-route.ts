import { Router } from "express";
import * as controller from "../controllers/leaderboard-controller";
import { validateRequest } from "../middleware/validate-request";
import { leaderboardSubmitLimiter } from "../middleware/rate-limit";

const router = Router();

router.get("/", controller.getLeaderboard);
router.get(
  "/:time",
  controller.isTopTenTimeValidators,
  validateRequest,
  controller.isTopTenTime,
);
router.post(
  "/",
  leaderboardSubmitLimiter,
  controller.leaderboardValidators,
  validateRequest,
  controller.addLeaderboardTime,
);

export default router;
