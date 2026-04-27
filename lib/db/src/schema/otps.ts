import { pgTable, text, timestamp, uuid, boolean, index } from "drizzle-orm/pg-core";

export const otpsTable = pgTable(
  "otps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    phone: text("phone").notNull(),
    code: text("code").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    used: boolean("used").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("otps_phone_idx").on(t.phone)],
);

export type Otp = typeof otpsTable.$inferSelect;
