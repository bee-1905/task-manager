import type { Request, Response, NextFunction } from "express";
import * as tasksService from "../services/tasks.service";
import { createTaskSchema, updateTaskSchema } from "../validators/tasks";
import { HttpError } from "../middleware/errorHandler";

export async function listTasks(req: Request, res: Response, next: NextFunction) {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const tasks = await tasksService.listTasks(req.userId!, status);
    res.json(tasks);
  } catch (err) {
    next(err);
  }
}

export async function getTask(req: Request, res: Response, next: NextFunction) {
  try {
    const task = await tasksService.getTask(req.userId!, req.params.id);
    res.json(task);
  } catch (err) {
    next(err);
  }
}

export async function createTask(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.errors[0]?.message ?? "Invalid input");
    }
    const task = await tasksService.createTask(req.userId!, parsed.data);
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.errors[0]?.message ?? "Invalid input");
    }
    const task = await tasksService.updateTask(req.userId!, req.params.id, parsed.data);
    res.json(task);
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req: Request, res: Response, next: NextFunction) {
  try {
    await tasksService.deleteTask(req.userId!, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
