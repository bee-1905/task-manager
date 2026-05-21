import type { CreateTaskDto, Task, UpdateTaskDto } from "@task-manager/shared";
import { QueryTypes } from "sequelize";
import { sequelize } from "../db/sequelize";
import { toTask, type TaskRow } from "../db/task.mapper";
import { HttpError } from "../middleware/errorHandler";

const TASK_COLUMNS = `
  id,
  title,
  description,
  status,
  due_date AS "dueDate",
  user_id AS "userId",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

export async function listTasks(userId: string, status?: string): Promise<Task[]> {
  const sql = status
    ? `
    SELECT ${TASK_COLUMNS}
    FROM tasks
    WHERE user_id = :userId AND status = :status
    ORDER BY updated_at DESC
    `
    : `
    SELECT ${TASK_COLUMNS}
    FROM tasks
    WHERE user_id = :userId
    ORDER BY updated_at DESC
    `;

  const rows = await sequelize.query<TaskRow>(sql, {
    replacements: status ? { userId, status } : { userId },
    type: QueryTypes.SELECT,
  });
  return rows.map(toTask);
}

export async function getTask(userId: string, taskId: string): Promise<Task> {
  const rows = await sequelize.query<TaskRow>(
    `
    SELECT ${TASK_COLUMNS}
    FROM tasks
    WHERE id = :taskId AND user_id = :userId
    LIMIT 1
    `,
    {
      replacements: { taskId, userId },
      type: QueryTypes.SELECT,
    },
  );

  const row = rows[0];
  if (!row) {
    throw new HttpError(404, "Task not found");
  }
  return toTask(row);
}

export async function createTask(userId: string, input: CreateTaskDto): Promise<Task> {
  const rows = await sequelize.query<TaskRow>(
    `
    INSERT INTO tasks (title, description, status, due_date, user_id)
    VALUES (:title, :description, :status, :dueDate, :userId)
    RETURNING ${TASK_COLUMNS}
    `,
    {
      replacements: {
        title: input.title,
        description: input.description ?? null,
        status: input.status ?? "todo",
        dueDate: input.dueDate ?? null,
        userId,
      },
      type: QueryTypes.SELECT,
    },
  );

  return toTask(rows[0]);
}

export async function updateTask(
  userId: string,
  taskId: string,
  input: UpdateTaskDto,
): Promise<Task> {
  const sets: string[] = [];
  const replacements: Record<string, unknown> = { taskId, userId };

  if (input.title !== undefined) {
    sets.push("title = :title");
    replacements.title = input.title;
  }
  if (input.description !== undefined) {
    sets.push("description = :description");
    replacements.description = input.description;
  }
  if (input.status !== undefined) {
    sets.push("status = :status");
    replacements.status = input.status;
  }
  if (input.dueDate !== undefined) {
    sets.push("due_date = :dueDate");
    replacements.dueDate = input.dueDate;
  }

  if (sets.length === 0) {
    return getTask(userId, taskId);
  }

  sets.push("updated_at = CURRENT_TIMESTAMP");

  const rows = await sequelize.query<TaskRow>(
    `
    UPDATE tasks
    SET ${sets.join(", ")}
    WHERE id = :taskId AND user_id = :userId
    RETURNING ${TASK_COLUMNS}
    `,
    {
      replacements,
      type: QueryTypes.SELECT,
    },
  );

  const row = rows[0];
  if (!row) {
    throw new HttpError(404, "Task not found");
  }
  return toTask(row);
}

export async function deleteTask(userId: string, taskId: string): Promise<void> {
  const rows = await sequelize.query<{ id: string }>(
    `
    DELETE FROM tasks
    WHERE id = :taskId AND user_id = :userId
    RETURNING id
    `,
    {
      replacements: { taskId, userId },
      type: QueryTypes.SELECT,
    },
  );

  if (!rows[0]) {
    throw new HttpError(404, "Task not found");
  }
}
