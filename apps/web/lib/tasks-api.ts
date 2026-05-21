import type {
  CreateTaskDto,
  Task,
  TaskStatus,
  UpdateTaskDto,
} from "@task-manager/shared";
import { apiFetch } from "./api";

export function fetchTasks(token: string, status?: TaskStatus): Promise<Task[]> {
  const query = status ? `?status=${status}` : "";
  return apiFetch<Task[]>(`/tasks${query}`, { token });
}

export function createTask(token: string, data: CreateTaskDto): Promise<Task> {
  return apiFetch<Task>("/tasks", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });
}

export function updateTask(
  token: string,
  id: string,
  data: UpdateTaskDto,
): Promise<Task> {
  return apiFetch<Task>(`/tasks/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(data),
  });
}

export function deleteTask(token: string, id: string): Promise<void> {
  return apiFetch<void>(`/tasks/${id}`, { method: "DELETE", token });
}
