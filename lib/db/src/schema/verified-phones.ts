import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const verifiedPhonesTable = pgTable("verified_phones", {
  phone: text("phone").primaryKey(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }).notNull().defaultNow(),
});

export type VerifiedPhone = typeof verifiedPhonesTable.$inferSelect;
