import { validationResult } from "express-validator";
import type { Request, Response, NextFunction } from "express";

const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: "Please fix errors and try again",
      errors: errors.array(),
    });
    return;
  }

  next();
};

export { validateRequest };
