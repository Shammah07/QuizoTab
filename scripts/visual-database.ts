import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "../lib/db/schema";
import type { Db } from "../lib/db";

export type { Db };
export { schema };
let client: Db | undefined;

export function db(): Db {
  const port = Number(process.env.QT_VISUAL_PORT);
  if (process.env.NODE_ENV !== "development" || process.env.VERCEL || process.env.DATABASE_URL ||
      process.env.QUIZOTAB_PILOT_PINS || !process.env.QT_VISUAL_PASSWORD || !Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Local visual review configuration refused.");
  return client ??= drizzle({schema,connection:{host:"127.0.0.1",port,database:"quizotab_pilot",
    user:"quizotab_pilot_app",password:process.env.QT_VISUAL_PASSWORD,max:4}});
}

export const transactionDb = db;
export function poolSample(): never { throw new Error("Staging telemetry unavailable in local review."); }
