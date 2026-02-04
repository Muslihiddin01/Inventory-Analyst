
import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Restore minimal schema to avoid migration issues
export const analysisRequests = pgTable("analysis_requests", {
  id: serial("id").primaryKey(),
  input: text("input").notNull(),
  output: text("output").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Added dummy tables to match previous schema if needed for migration stability, 
// though db:push --force should handle it.
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
});

export const insertAnalysisRequestSchema = createInsertSchema(analysisRequests).omit({
  id: true,
  createdAt: true,
});

export type AnalysisRequest = typeof analysisRequests.$inferSelect;
export type InsertAnalysisRequest = z.infer<typeof insertAnalysisRequestSchema>;
