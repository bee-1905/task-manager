import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { AuthResponse, LoginDto, RegisterDto } from "@task-manager/shared";
import { QueryTypes } from "sequelize";
import { env } from "../config/env";
import { sequelize } from "../db/sequelize";
import { HttpError } from "../middleware/errorHandler";

interface UserRow {
  id: string;
  email: string;
  createdAt: Date | string;
}

interface UserWithPasswordRow extends UserRow {
  password: string;
}

function signToken(userId: string) {
  return jwt.sign({ userId }, env.jwtSecret, { expiresIn: "7d" });
}

function toUser(user: UserRow) {
  const createdAt =
    user.createdAt instanceof Date
      ? user.createdAt.toISOString()
      : new Date(user.createdAt).toISOString();

  return {
    id: user.id,
    email: user.email,
    createdAt,
  };
}

export async function register(input: RegisterDto): Promise<AuthResponse> {
  const existing = await sequelize.query<{ id: string }>(
    `SELECT id FROM users WHERE email = :email LIMIT 1`,
    {
      replacements: { email: input.email },
      type: QueryTypes.SELECT,
    },
  );

  if (existing[0]) {
    throw new HttpError(409, "Email already registered");
  }

  const password = await bcrypt.hash(input.password, 10);
  const rows = await sequelize.query<UserRow>(
    `
    INSERT INTO users (email, password)
    VALUES (:email, :password)
    RETURNING id, email, created_at AS "createdAt"
    `,
    {
      replacements: { email: input.email, password },
      type: QueryTypes.SELECT,
    },
  );

  const user = rows[0];
  return { user: toUser(user), token: signToken(user.id) };
}

export async function login(input: LoginDto): Promise<AuthResponse> {
  const rows = await sequelize.query<UserWithPasswordRow>(
    `
    SELECT id, email, password, created_at AS "createdAt"
    FROM users
    WHERE email = :email
    LIMIT 1
    `,
    {
      replacements: { email: input.email },
      type: QueryTypes.SELECT,
    },
  );

  const user = rows[0];
  if (!user) {
    throw new HttpError(401, "Invalid email or password");
  }

  const valid = await bcrypt.compare(input.password, user.password);
  if (!valid) {
    throw new HttpError(401, "Invalid email or password");
  }

  return { user: toUser(user), token: signToken(user.id) };
}
