import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const referrersTable = pgTable("referrers", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => usersTable.id),
  code: varchar("code", { length: 20 }).notNull().unique(),
  name: text("name").notNull(),
  phone: varchar("phone", { length: 20 }),
  iban: varchar("iban", { length: 30 }),
  totalRegistrations: integer("total_registrations").notNull().default(0),
  totalEarnings: integer("total_earnings").notNull().default(0),
  pendingEarnings: integer("pending_earnings").notNull().default(0),
  paidEarnings: integer("paid_earnings").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReferrerSchema = createInsertSchema(referrersTable).omit({ id: true, createdAt: true, totalRegistrations: true, totalEarnings: true, pendingEarnings: true, paidEarnings: true });
export type InsertReferrer = z.infer<typeof insertReferrerSchema>;
export type Referrer = typeof referrersTable.$inferSelect;
