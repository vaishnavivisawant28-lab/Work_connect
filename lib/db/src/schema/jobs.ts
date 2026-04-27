import { pgTable, text, integer, timestamp, uuid, boolean } from "drizzle-orm/pg-core";

export const jobsTable = pgTable("jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  wagePerDay: integer("wage_per_day").notNull(),
  city: text("city").notNull().default("other"),
  location: text("location").notNull(),
  contactName: text("contact_name").notNull(),
  contactPhone: text("contact_phone").notNull(),
  contactAddress: text("contact_address").notNull().default(""),
  aadhaarLast4: text("aadhaar_last4").notNull().default(""),
  phoneVerified: boolean("phone_verified").notNull().default(false),
  workersNeeded: integer("workers_needed").notNull().default(1),
  postedAt: timestamp("posted_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Job = typeof jobsTable.$inferSelect;
export type InsertJob = typeof jobsTable.$inferInsert;
