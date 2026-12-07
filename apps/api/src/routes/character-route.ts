import { Router } from "express";
import * as controller from "../controllers/character-controller";
import { validateRequest } from "../middleware/validate-request";
import { guessLimiter } from "../middleware/rate-limit";

const router = Router();

router.get("/", controller.getCharacters);
router.post(
  "/validate",
  guessLimiter,
  controller.validateCharacterValidators,
  validateRequest,
  controller.validateCharacter,
);

export default router;
