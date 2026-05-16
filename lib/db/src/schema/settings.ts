import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

export const settingsTable = pgTable("settings", {
  id: text("id").primaryKey().default("default"),
  registrationFee: integer("registration_fee").notNull().default(500000),
  referrerCommission: integer("referrer_commission").notNull().default(100000),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Settings = typeof settingsTable.$inferSelect;
