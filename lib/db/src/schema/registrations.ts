import { pgTable, text, varchar, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { referrersTable } from "./referrers";

export const registrationStatusEnum = pgEnum("registration_status", ["pending", "paid", "cancelled"]);

export const registrationsTable = pgTable("registrations", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: text("email"),
  status: registrationStatusEnum("status").notNull().default("pending"),
  referralCode: varchar("referral_code", { length: 20 }),
  referrerId: text("referrer_id").references(() => referrersTable.id),
  amount: integer("amount").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRegistrationSchema = createInsertSchema(registrationsTable).omit({ id: true, createdAt: true });
export type InsertRegistration = z.infer<typeof insertRegistrationSchema>;
export type Registration = typeof registrationsTable.$inferSelect;
