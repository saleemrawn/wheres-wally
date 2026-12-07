import { Router } from "express";
import * as controller from "../controllers/game-controller";
import { validateRequest } from "../middleware/validate-request";
import { gameStartLimiter } from "../middleware/rate-limit";

const router = Router();

router.post("/", gameStartLimiter, controller.startGame);
router.post(
  "/:id/finish",
  controller.finishGameValidators,
  validateRequest,
  controller.finishGame,
);

export default router;
