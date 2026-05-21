import type { Request, Response, NextFunction } from "express";
import * as authService from "../services/auth.service";
import { loginSchema, registerSchema } from "../validators/auth";
import { HttpError } from "../middleware/errorHandler";

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.errors[0]?.message ?? "Invalid input");
    }
    const result = await authService.register(parsed.data);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.errors[0]?.message ?? "Invalid input");
    }
    const result = await authService.login(parsed.data);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
