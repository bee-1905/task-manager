import { Sequelize } from "sequelize";
import { env } from "../config/env";

export const sequelize = new Sequelize(env.databaseUrl, {
  dialect: "postgres",
  logging: process.env.NODE_ENV === "development" ? console.log : false,
});

export async function connectDb(): Promise<void> {
  await sequelize.authenticate();
}
