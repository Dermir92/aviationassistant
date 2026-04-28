import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "@/lib/db/schema";

declare global {
  // eslint-disable-next-line no-var
  var __aviationAssistantDb:
    | ReturnType<typeof drizzle<typeof schema>>
    | undefined;
}

export function getDb() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    return null;
  }

  if (!globalThis.__aviationAssistantDb) {
    const sql = neon(connectionString);
    globalThis.__aviationAssistantDb = drizzle(sql, { schema });
  }

  return globalThis.__aviationAssistantDb;
}
