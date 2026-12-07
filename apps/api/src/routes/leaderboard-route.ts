import { Router } from "express";
import * as controller from "../controllers/leaderboard-controller";
import { validateRequest } from "../middleware/validate-request";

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
  controller.leaderboardValidators,
  validateRequest,
  controller.addLeaderboardTime,
);

export default router;
