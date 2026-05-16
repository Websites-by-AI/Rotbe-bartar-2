import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";

export const otpTable = pgTable("otp", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  phone: varchar("phone", { length: 20 }).notNull(),
  code: varchar("code", { length: 5 }).notNull(),
  used: boolean("used").notNull().default(false),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Otp = typeof otpTable.$inferSelect;
