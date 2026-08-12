import { pgTable, text, serial, timestamp, integer, unique, boolean, date, jsonb } from "drizzle-orm/pg-core";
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

export const initiativeDraftsTable = pgTable("initiative_drafts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id, { onDelete: "cascade" }).notNull().unique(),
  answers: text("answers").notNull().default("{}"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertInitiativeDraftSchema = createInsertSchema(initiativeDraftsTable).omit({ id: true, updatedAt: true });
export type InsertInitiativeDraft = z.infer<typeof insertInitiativeDraftSchema>;
export type InitiativeDraft = typeof initiativeDraftsTable.$inferSelect;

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
  adminNotes: text("admin_notes").notNull().default(""),
  editingLocked: boolean("editing_locked").notNull().default(false),
  reviewedAt: text("reviewed_at"),
  reviewedByAdminId: integer("reviewed_by_admin_id").references(() => usersTable.id, { onDelete: "set null" }),
  adminRejected: boolean("admin_rejected").notNull().default(false),
  adminRejectionReason: text("admin_rejection_reason"),
  eventLifecycle: text("event_lifecycle").notNull().default("before_event"),
  financeSheetUrl: text("finance_sheet_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativeDashboardSchema = createInsertSchema(initiativeDashboardsTable).omit({ id: true, createdAt: true });
export type InsertInitiativeDashboard = z.infer<typeof insertInitiativeDashboardSchema>;
export type InitiativeDashboard = typeof initiativeDashboardsTable.$inferSelect;

export const initiativeBudgetSourcesTable = pgTable("initiative_budget_sources", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  sourceType: text("source_type").notNull().default("other"),
  sourceName: text("source_name").notNull().default(""),
  amount: text("amount").notNull().default("0"),
  approvalStatus: text("approval_status").notNull().default("pending"),
  rejectionReason: text("rejection_reason"),
  categoryDistributions: text("category_distributions"),
  addedByAdminId: integer("added_by_admin_id").references(() => usersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativeBudgetSourceSchema = createInsertSchema(initiativeBudgetSourcesTable).omit({ id: true, createdAt: true });
export type InsertInitiativeBudgetSource = z.infer<typeof insertInitiativeBudgetSourceSchema>;
export type InitiativeBudgetSource = typeof initiativeBudgetSourcesTable.$inferSelect;

export const initiativeBudgetDistributionsTable = pgTable("initiative_budget_distributions", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  category: text("category").notNull(),
  amount: text("amount").notNull().default("0"),
  note: text("note"),
  setByAdminId: integer("set_by_admin_id").references(() => usersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => [
  unique("budget_dist_uniq").on(t.dashboardId, t.category),
]);

export const insertInitiativeBudgetDistributionSchema = createInsertSchema(initiativeBudgetDistributionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertInitiativeBudgetDistribution = z.infer<typeof insertInitiativeBudgetDistributionSchema>;
export type InitiativeBudgetDistribution = typeof initiativeBudgetDistributionsTable.$inferSelect;

export const initiativeLogsTable = pgTable("initiative_logs", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  actorUserId: integer("actor_user_id").references(() => usersTable.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  category: text("category").notNull().default("global"),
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

export const initiativePhasesTable = pgTable("initiative_phases", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull().default(""),
  description: text("description").notNull().default(""),
  startDate: text("start_date").notNull().default(""),
  endDate: text("end_date").notNull().default(""),
  status: text("status").notNull().default("upcoming"),
  trackKey: text("track_key"),
  order: integer("order").notNull().default(0),
  isPlaceholder: boolean("is_placeholder").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativePhaseSchema = createInsertSchema(initiativePhasesTable).omit({ id: true, createdAt: true });
export type InsertInitiativePhase = z.infer<typeof insertInitiativePhaseSchema>;
export type InitiativePhase = typeof initiativePhasesTable.$inferSelect;

export const initiativeFinanceEntriesTable = pgTable("initiative_finance_entries", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  itemName: text("item_name").notNull(),
  category: text("category").notNull().default(""),
  quantity: text("quantity").notNull().default("1"),
  estimatedCost: text("estimated_cost").notNull().default("0"),
  actualCost: text("actual_cost"),
  cost: text("cost").notNull().default("0"),
  total: text("total").notNull().default("0"),
  paymentType: text("payment_type").notNull().default("direct"),
  paid: boolean("paid").notNull().default(false),
  paymentStatus: text("payment_status").notNull().default("not_paid"),
  paidFrom: text("paid_from"),
  iban: text("iban"),
  recipientName: text("recipient_name"),
  responsiblePerson: text("responsible_person"),
  attachmentUrl: text("attachment_url"),
  paidBy: text("paid_by"),
  transferStatus: text("transfer_status"),
  transferDate: text("transfer_date"),
  proofUrl: text("proof_url"),
  approvalStatus: text("approval_status").notNull().default("pending"),
  rejectionReason: text("rejection_reason"),
  createdByUserId: integer("created_by_user_id").references(() => usersTable.id, { onDelete: "set null" }),
  updatedByUserId: integer("updated_by_user_id").references(() => usersTable.id, { onDelete: "set null" }),
  phaseId: integer("phase_id").references(() => initiativePhasesTable.id, { onDelete: "set null" }),
  isPlaceholder: boolean("is_placeholder").notNull().default(false),
  airtableRecordId: text("airtable_record_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertInitiativeFinanceEntrySchema = createInsertSchema(initiativeFinanceEntriesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertInitiativeFinanceEntry = z.infer<typeof insertInitiativeFinanceEntrySchema>;
export type InitiativeFinanceEntry = typeof initiativeFinanceEntriesTable.$inferSelect;

export const initiativeTasksTable = pgTable("initiative_tasks", {
  id: serial("id").primaryKey(),
  phaseId: integer("phase_id").references(() => initiativePhasesTable.id, { onDelete: "cascade" }).notNull(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  titleEn: text("title_en").notNull().default(""),
  description: text("description").notNull().default(""),
  status: text("status").notNull().default("pending"),
  assigneeName: text("assignee_name"),
  assignedUserId: integer("assigned_user_id").references(() => usersTable.id, { onDelete: "set null" }),
  trackKey: text("track_key"),
  dueDate: text("due_date"),
  financeEntryId: integer("finance_entry_id").references(() => initiativeFinanceEntriesTable.id, { onDelete: "set null" }),
  inputFileUrls: text("input_file_urls").notNull().default("[]"),
  inputLinkUrls: text("input_link_urls").notNull().default("[]"),
  outputDescription: text("output_description").notNull().default(""),
  outputFileUrls: text("output_file_urls").notNull().default("[]"),
  outputLinkUrls: text("output_link_urls").notNull().default("[]"),
  notes: text("notes").notNull().default(""),
  isPlaceholder: boolean("is_placeholder").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativeTaskSchema = createInsertSchema(initiativeTasksTable).omit({ id: true, createdAt: true });
export type InsertInitiativeTask = z.infer<typeof insertInitiativeTaskSchema>;
export type InitiativeTask = typeof initiativeTasksTable.$inferSelect;

export const initiativeTeamPositionsTable = pgTable("initiative_team_positions", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  parentId: integer("parent_id"),
  title: text("title").notNull(),
  titleEn: text("title_en").notNull().default(""),
  trackKey: text("track_key"),
  assignedUserId: integer("assigned_user_id").references(() => usersTable.id, { onDelete: "set null" }),
  assignedNameOverride: text("assigned_name_override"),
  layer: integer("layer").notNull().default(1),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativeTeamPositionSchema = createInsertSchema(initiativeTeamPositionsTable).omit({ id: true, createdAt: true });
export type InsertInitiativeTeamPosition = z.infer<typeof insertInitiativeTeamPositionSchema>;
export type InitiativeTeamPosition = typeof initiativeTeamPositionsTable.$inferSelect;

export const initiativeNotesTable = pgTable("initiative_notes", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  authorId: integer("author_id").references(() => usersTable.id, { onDelete: "set null" }),
  content: text("content").notNull(),
  context: text("context").notNull().default("general"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertInitiativeNoteSchema = createInsertSchema(initiativeNotesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertInitiativeNote = z.infer<typeof insertInitiativeNoteSchema>;
export type InitiativeNote = typeof initiativeNotesTable.$inferSelect;

export const initiativeChatMessagesTable = pgTable("initiative_chat_messages", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  senderId: integer("sender_id").references(() => usersTable.id, { onDelete: "set null" }),
  senderRole: text("sender_role").notNull().default("member"),
  text: text("text").notNull(),
  attachments: text("attachments").notNull().default("[]"),
  chatDate: date("chat_date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativeChatMessageSchema = createInsertSchema(initiativeChatMessagesTable).omit({ id: true, createdAt: true });
export type InsertInitiativeChatMessage = z.infer<typeof insertInitiativeChatMessageSchema>;
export type InitiativeChatMessage = typeof initiativeChatMessagesTable.$inferSelect;

export const initiativeResourcesTable = pgTable("initiative_resources", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  titleEn: text("title_en").notNull().default(""),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default("general"),
  relatedType: text("related_type"),
  relatedTrack: text("related_track"),
  url: text("url"),
  fileRef: text("file_ref"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativeResourceSchema = createInsertSchema(initiativeResourcesTable).omit({ id: true, createdAt: true });
export type InsertInitiativeResource = z.infer<typeof insertInitiativeResourceSchema>;
export type InitiativeResource = typeof initiativeResourcesTable.$inferSelect;

export const initiativeAlertsTable = pgTable("initiative_alerts", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  message: text("message").notNull(),
  messageEn: text("message_en").notNull().default(""),
  severity: text("severity").notNull().default("info"),
  scopeType: text("scope_type").notNull().default("general"),
  scopeKey: text("scope_key"),
  createdByUserId: integer("created_by_user_id").references(() => usersTable.id, { onDelete: "set null" }),
  resolvedAt: timestamp("resolved_at"),
  resolvedByUserId: integer("resolved_by_user_id").references(() => usersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInitiativeAlertSchema = createInsertSchema(initiativeAlertsTable).omit({ id: true, createdAt: true });
export type InsertInitiativeAlert = z.infer<typeof insertInitiativeAlertSchema>;
export type InitiativeAlert = typeof initiativeAlertsTable.$inferSelect;

export const initiativeDeliverablesTable = pgTable("initiative_deliverables", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull().default(""),
  description: text("description").notNull().default(""),
  outputType: text("output_type").notNull().default("file"),
  deadline: text("deadline"),
  eventStage: text("event_stage").notNull().default("before_event"),
  templateUrl: text("template_url"),
  order: integer("order").notNull().default(0),
  createdByAdminId: integer("created_by_admin_id").references(() => usersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertInitiativeDeliverableSchema = createInsertSchema(initiativeDeliverablesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertInitiativeDeliverable = z.infer<typeof insertInitiativeDeliverableSchema>;
export type InitiativeDeliverable = typeof initiativeDeliverablesTable.$inferSelect;

export const initiativeDeliverableSubmissionsTable = pgTable("initiative_deliverable_submissions", {
  id: serial("id").primaryKey(),
  deliverableId: integer("deliverable_id").references(() => initiativeDeliverablesTable.id, { onDelete: "cascade" }).notNull(),
  dashboardId: integer("dashboard_id").references(() => initiativeDashboardsTable.id, { onDelete: "cascade" }).notNull(),
  status: text("status").notNull().default("pending"),
  submittedText: text("submitted_text"),
  submittedFileUrl: text("submitted_file_url"),
  submittedLinkUrl: text("submitted_link_url"),
  submittedNote: text("submitted_note"),
  reviewNote: text("review_note"),
  submittedAt: timestamp("submitted_at"),
  reviewedAt: timestamp("reviewed_at"),
  reviewedByAdminId: integer("reviewed_by_admin_id").references(() => usersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => [
  unique("deliverable_submission_uniq").on(t.deliverableId, t.dashboardId),
]);

export const insertInitiativeDeliverableSubmissionSchema = createInsertSchema(initiativeDeliverableSubmissionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertInitiativeDeliverableSubmission = z.infer<typeof insertInitiativeDeliverableSubmissionSchema>;
export type InitiativeDeliverableSubmission = typeof initiativeDeliverableSubmissionsTable.$inferSelect;

export const adminAuditLogsTable = pgTable("admin_audit_logs", {
  id: serial("id").primaryKey(),
  actorAdminId: integer("actor_admin_id").references(() => usersTable.id, { onDelete: "set null" }),
  actorEmail: text("actor_email").notNull().default(""),
  actorRole: text("actor_role").notNull().default(""),
  tableName: text("table_name").notNull(),
  rowId: text("row_id").notNull().default(""),
  action: text("action").notNull(),
  changes: jsonb("changes").notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAdminAuditLogSchema = createInsertSchema(adminAuditLogsTable).omit({ id: true, createdAt: true });
export type InsertAdminAuditLog = z.infer<typeof insertAdminAuditLogSchema>;
export type AdminAuditLog = typeof adminAuditLogsTable.$inferSelect;

export * from "./conversations";
export * from "./messages";

// ── Library / Setup tables ────────────────────────────────────────────────

export const setupInitiativeTypesTable = pgTable("setup_initiative_types", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  labelAr: text("label_ar").notNull(),
  labelEn: text("label_en").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
export const insertSetupInitiativeTypeSchema = createInsertSchema(setupInitiativeTypesTable).omit({ id: true, createdAt: true });
export type InsertSetupInitiativeType = z.infer<typeof insertSetupInitiativeTypeSchema>;
export type SetupInitiativeType = typeof setupInitiativeTypesTable.$inferSelect;

export const setupTracksTable = pgTable("setup_tracks", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  labelAr: text("label_ar").notNull(),
  labelEn: text("label_en").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
export const insertSetupTrackSchema = createInsertSchema(setupTracksTable).omit({ id: true, createdAt: true });
export type InsertSetupTrack = z.infer<typeof insertSetupTrackSchema>;
export type SetupTrack = typeof setupTracksTable.$inferSelect;

export const librarySectionsTable = pgTable("library_sections", {
  id: serial("id").primaryKey(),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull().default(""),
  icon: text("icon").notNull().default("📚"),
  color: text("color").notNull().default("#1abc9c"),
  order: integer("order").notNull().default(0),
  isGeneral: boolean("is_general").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
export const insertLibrarySectionSchema = createInsertSchema(librarySectionsTable).omit({ id: true, createdAt: true });
export type InsertLibrarySection = z.infer<typeof insertLibrarySectionSchema>;
export type LibrarySection = typeof librarySectionsTable.$inferSelect;

export const libraryResourcesTable = pgTable("library_resources", {
  id: serial("id").primaryKey(),
  sectionId: integer("section_id").references(() => librarySectionsTable.id, { onDelete: "cascade" }).notNull(),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull().default(""),
  description: text("description").notNull().default(""),
  resourceType: text("resource_type").notNull().default("link"), // text | video | link | external
  url: text("url"),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
export const insertLibraryResourceSchema = createInsertSchema(libraryResourcesTable).omit({ id: true, createdAt: true });
export type InsertLibraryResource = z.infer<typeof insertLibraryResourceSchema>;
export type LibraryResource = typeof libraryResourcesTable.$inferSelect;

export const libraryResourceRelationsTable = pgTable("library_resource_relations", {
  id: serial("id").primaryKey(),
  resourceId: integer("resource_id").references(() => libraryResourcesTable.id, { onDelete: "cascade" }).notNull(),
  relationType: text("relation_type").notNull(), // initiative_type | track
  relationKey: text("relation_key").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const libraryResourceBlocksTable = pgTable("library_resource_blocks", {
  id: serial("id").primaryKey(),
  resourceId: integer("resource_id").references(() => libraryResourcesTable.id, { onDelete: "cascade" }).notNull(),
  blockType: text("block_type").notNull(), // text | video | link | divider
  content: jsonb("content").notNull().default({}),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
export const insertLibraryResourceBlockSchema = createInsertSchema(libraryResourceBlocksTable).omit({ id: true, createdAt: true });
export type InsertLibraryResourceBlock = z.infer<typeof insertLibraryResourceBlockSchema>;
export type LibraryResourceBlock = typeof libraryResourceBlocksTable.$inferSelect;
