import type { Request, Response } from "express";
import type { ApiResponse } from "../lib/api-types";
import type { Illustration } from "../../generated/prisma/client";
import * as repository from "../repositories/illustration-repository";

const getIllustrations = async (
  _req: Request,
  res: Response<ApiResponse<Illustration[]>>,
) => {
  const illustrations = await repository.getIllustrations();
  res.status(200).json({ success: true, data: illustrations });
};

export { getIllustrations };
