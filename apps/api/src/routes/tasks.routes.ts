import { Router } from "express";
import * as tasksController from "../controllers/tasks.controller";
import { requireAuth } from "../middleware/auth";

export const tasksRouter = Router();

tasksRouter.use(requireAuth);
tasksRouter.get("/", tasksController.listTasks);
tasksRouter.post("/", tasksController.createTask);
tasksRouter.get("/:id", tasksController.getTask);
tasksRouter.patch("/:id", tasksController.updateTask);
tasksRouter.delete("/:id", tasksController.deleteTask);
