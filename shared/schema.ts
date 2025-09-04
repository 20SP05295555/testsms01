import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const smsMessages = pgTable("sms_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageSid: text("message_sid").notNull().unique(),
  from: text("from").notNull(),
  to: text("to").notNull(),
  body: text("body").notNull(),
  accountSid: text("account_sid"),
  apiVersion: text("api_version"),
  carrier: text("carrier"),
  status: text("status").notNull().default("received"),
  receivedAt: timestamp("received_at").notNull().defaultNow(),
  characterCount: integer("character_count").notNull(),
  rawWebhookData: text("raw_webhook_data"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertSmsMessageSchema = createInsertSchema(smsMessages).omit({
  id: true,
  receivedAt: true,
  characterCount: true,
});

export const webhookSmsSchema = z.object({
  MessageSid: z.string(),
  From: z.string(),
  To: z.string(),
  Body: z.string(),
  AccountSid: z.string().optional(),
  ApiVersion: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type SmsMessage = typeof smsMessages.$inferSelect;
export type InsertSmsMessage = z.infer<typeof insertSmsMessageSchema>;
export type WebhookSmsData = z.infer<typeof webhookSmsSchema>;
