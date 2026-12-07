import { Router } from "express";
import * as controller from "../controllers/character-controller";
import { validateRequest } from "../middleware/validate-request";

const router = Router();

router.get("/", controller.getCharacters);
router.post(
  "/validate",
  controller.validateCharacterValidators,
  validateRequest,
  controller.validateCharacter,
);

export default router;
