import { pgTable, text, serial, timestamp, integer, unique, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull().default(""),
  lastName: text("last_name").notNull().default(""),
  firstNameEn: text("first_name_en").notNull().default(""),
  lastNameEn: text("last_name_en").notNull().default(""),
  email: text("email").notNull(),
  phone: text("phone").notNull().default(""),
  position: text("position"),
  password: text("password"),
  role: text("role"),
  gender: text("gender"),
  avatarUrl: text("avatar_url"),
  studentId: text("student_id").unique(),
  graduationYear: text("graduation_year"),
  major: text("major"),
  hoursTerm261: text("hours_term_261"),
  hoursTerm262: text("hours_term_262"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;

export const initiativesTable = pgTable("initiatives", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  status: text("status").notNull().default("مقترحة"),
  audience: text("audience").notNull().default(""),
  budget: text("budget").notNull().default(""),
  teamSize: text("team_size").notNull().default(""),
  submitterName: text("submitter_name").notNull().default(""),
  submitterPhone: text("submitter_phone").notNull().default(""),
  submitterStudentId: text("submitter_student_id").notNull().default(""),
  answers: text("answers").notNull().default("{}"),
  fileUrl: text("file_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativeSchema = createInsertSchema(initiativesTable).omit({ id: true, createdAt: true });
export type InsertInitiative = z.infer<typeof insertInitiativeSchema>;
export type Initiative = typeof initiativesTable.$inferSelect;

export const evaluationsTable = pgTable("evaluations", {
  id: serial("id").primaryKey(),
  initiativeId: integer("initiative_id").references(() => initiativesTable.id, { onDelete: "cascade" }).notNull(),
  evaluatorId: integer("evaluator_id").references(() => usersTable.id, { onDelete: "cascade" }).notNull(),
  questionKey: text("question_key").notNull(),
  score: integer("score").notNull(),
  comment: text("comment").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  unique("eval_uniq").on(t.initiativeId, t.evaluatorId, t.questionKey),
]);

export const insertEvaluationSchema = createInsertSchema(evaluationsTable).omit({ id: true, createdAt: true });
export type InsertEvaluation = z.infer<typeof insertEvaluationSchema>;
export type Evaluation = typeof evaluationsTable.$inferSelect;

export const initiativeDashboardsTable = pgTable("initiative_dashboards", {
  id: serial("id").primaryKey(),
  initiativeId: integer("initiative_id").references(() => initiativesTable.id, { onDelete: "cascade" }).notNull().unique(),
  slug: text("slug").notNull().unique(),
  type: text("type").notNull().default(""),
  tracks: text("tracks").notNull().default("[]"),
  setupComplete: boolean("setup_complete").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativeDashboardSchema = createInsertSchema(initiativeDashboardsTable).omit({ id: true, createdAt: true });
export type InsertInitiativeDashboard = z.infer<typeof insertInitiativeDashboardSchema>;
export type InitiativeDashboard = typeof initiativeDashboardsTable.$inferSelect;

export const initiativeLogsTable = pgTable("initiative_logs", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  actorUserId: integer("actor_user_id").references(() => usersTable.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  detail: text("detail").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativeLogSchema = createInsertSchema(initiativeLogsTable).omit({ id: true, createdAt: true });
export type InsertInitiativeLog = z.infer<typeof insertInitiativeLogSchema>;
export type InitiativeLog = typeof initiativeLogsTable.$inferSelect;

export const initiativeMembersTable = pgTable("initiative_members", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  userId: integer("user_id").references(() => usersTable.id, { onDelete: "cascade" }).notNull(),
  role: text("role").notNull().default("member"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  unique("member_uniq").on(t.dashboardId, t.userId),
]);

export const insertInitiativeMemberSchema = createInsertSchema(initiativeMembersTable).omit({ id: true, createdAt: true });
export type InsertInitiativeMember = z.infer<typeof insertInitiativeMemberSchema>;
export type InitiativeMember = typeof initiativeMembersTable.$inferSelect;
