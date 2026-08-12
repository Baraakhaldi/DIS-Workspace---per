import { Router, type IRouter, type Request, type Response } from "express";
import { eq, asc, inArray, and } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  setupInitiativeTypesTable,
  setupTracksTable,
  librarySectionsTable,
  libraryResourcesTable,
  libraryResourceRelationsTable,
  libraryResourceBlocksTable,
  initiativeDashboardsTable,
  initiativeMembersTable,
  initiativesTable,
} from "@workspace/db";
import { lookupAdminSession } from "./adminAuth";
import { lookupUserSession } from "./users";

type AuthedRequest = Request;

const router: IRouter = Router();

// ── Helpers ───────────────────────────────────────────────────────────────

function requireAdmin(req: AuthedRequest, res: Response): boolean {
  const session = lookupAdminSession(req.headers["x-admin-token"]);
  if (!session) {
    res.status(403).json({ error: "Admin access required" });
    return false;
  }
  return true;
}

// ── Public: setup config ──────────────────────────────────────────────────

router.get("/setup/config", async (req: AuthedRequest, res: Response): Promise<void> => {
  try {
    const [types, tracks] = await Promise.all([
      db.select().from(setupInitiativeTypesTable).orderBy(asc(setupInitiativeTypesTable.order), asc(setupInitiativeTypesTable.id)),
      db.select().from(setupTracksTable).orderBy(asc(setupTracksTable.order), asc(setupTracksTable.id)),
    ]);
    res.json({ types, tracks });
  } catch (e) {
    req.log.error({ err: e }, "[GET setup/config]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Admin: setup initiative types CRUD ───────────────────────────────────

router.get("/admin/setup/initiative-types", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  try {
    const rows = await db.select().from(setupInitiativeTypesTable).orderBy(asc(setupInitiativeTypesTable.order), asc(setupInitiativeTypesTable.id));
    res.json(rows);
  } catch (e) {
    req.log.error({ err: e }, "[GET admin/setup/initiative-types]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/setup/initiative-types", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const { key, labelAr, labelEn, order } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof key !== "string" || !key.trim()) { res.status(400).json({ error: "key required" }); return; }
  if (typeof labelAr !== "string" || !labelAr.trim()) { res.status(400).json({ error: "labelAr required" }); return; }
  try {
    const [row] = await db.insert(setupInitiativeTypesTable).values({
      key: key.trim(),
      labelAr: labelAr.trim(),
      labelEn: typeof labelEn === "string" ? labelEn.trim() : "",
      order: typeof order === "number" ? order : 0,
    }).returning();
    res.status(201).json(row);
  } catch (e) {
    req.log.error({ err: e }, "[POST admin/setup/initiative-types]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/setup/initiative-types/:id", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { key, labelAr, labelEn, order } = (req.body ?? {}) as Record<string, unknown>;
  const updates: Record<string, unknown> = {};
  if (typeof key === "string" && key.trim()) updates.key = key.trim();
  if (typeof labelAr === "string" && labelAr.trim()) updates.labelAr = labelAr.trim();
  if (typeof labelEn === "string") updates.labelEn = labelEn.trim();
  if (typeof order === "number") updates.order = order;
  try {
    const [row] = await db.update(setupInitiativeTypesTable).set(updates).where(eq(setupInitiativeTypesTable.id, id)).returning();
    if (!row) { res.status(404).json({ error: "Not found" }); return; }
    res.json(row);
  } catch (e) {
    req.log.error({ err: e }, "[PATCH admin/setup/initiative-types/:id]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/setup/initiative-types/:id", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(setupInitiativeTypesTable).where(eq(setupInitiativeTypesTable.id, id));
    res.status(204).end();
  } catch (e) {
    req.log.error({ err: e }, "[DELETE admin/setup/initiative-types/:id]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Admin: setup tracks CRUD ──────────────────────────────────────────────

router.get("/admin/setup/tracks", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  try {
    const rows = await db.select().from(setupTracksTable).orderBy(asc(setupTracksTable.order), asc(setupTracksTable.id));
    res.json(rows);
  } catch (e) {
    req.log.error({ err: e }, "[GET admin/setup/tracks]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/setup/tracks", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const { key, labelAr, labelEn, order } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof key !== "string" || !key.trim()) { res.status(400).json({ error: "key required" }); return; }
  if (typeof labelAr !== "string" || !labelAr.trim()) { res.status(400).json({ error: "labelAr required" }); return; }
  try {
    const [row] = await db.insert(setupTracksTable).values({
      key: key.trim(),
      labelAr: labelAr.trim(),
      labelEn: typeof labelEn === "string" ? labelEn.trim() : "",
      order: typeof order === "number" ? order : 0,
    }).returning();
    res.status(201).json(row);
  } catch (e) {
    req.log.error({ err: e }, "[POST admin/setup/tracks]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/setup/tracks/:id", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { key, labelAr, labelEn, order } = (req.body ?? {}) as Record<string, unknown>;
  const updates: Record<string, unknown> = {};
  if (typeof key === "string" && key.trim()) updates.key = key.trim();
  if (typeof labelAr === "string" && labelAr.trim()) updates.labelAr = labelAr.trim();
  if (typeof labelEn === "string") updates.labelEn = labelEn.trim();
  if (typeof order === "number") updates.order = order;
  try {
    const [row] = await db.update(setupTracksTable).set(updates).where(eq(setupTracksTable.id, id)).returning();
    if (!row) { res.status(404).json({ error: "Not found" }); return; }
    res.json(row);
  } catch (e) {
    req.log.error({ err: e }, "[PATCH admin/setup/tracks/:id]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/setup/tracks/:id", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(setupTracksTable).where(eq(setupTracksTable.id, id));
    res.status(204).end();
  } catch (e) {
    req.log.error({ err: e }, "[DELETE admin/setup/tracks/:id]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Admin: library sections CRUD ──────────────────────────────────────────

router.get("/admin/library/sections", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  try {
    const sections = await db.select().from(librarySectionsTable).orderBy(asc(librarySectionsTable.order), asc(librarySectionsTable.id));
    // Attach resources + relations for each section
    const resourceRows = sections.length
      ? await db.select().from(libraryResourcesTable)
          .where(inArray(libraryResourcesTable.sectionId, sections.map(s => s.id)))
          .orderBy(asc(libraryResourcesTable.order), asc(libraryResourcesTable.id))
      : [];
    const resourceIds = resourceRows.map(r => r.id);
    const relationRows = resourceIds.length
      ? await db.select().from(libraryResourceRelationsTable)
          .where(inArray(libraryResourceRelationsTable.resourceId, resourceIds))
      : [];
    const relsByResource = new Map<number, { relationType: string; relationKey: string }[]>();
    for (const rel of relationRows) {
      const arr = relsByResource.get(rel.resourceId) ?? [];
      arr.push({ relationType: rel.relationType, relationKey: rel.relationKey });
      relsByResource.set(rel.resourceId, arr);
    }
    const resourcesBySec = new Map<number, object[]>();
    for (const r of resourceRows) {
      const arr = resourcesBySec.get(r.sectionId) ?? [];
      arr.push({ ...r, relations: relsByResource.get(r.id) ?? [] });
      resourcesBySec.set(r.sectionId, arr);
    }
    const result = sections.map(s => ({ ...s, resources: resourcesBySec.get(s.id) ?? [] }));
    res.json(result);
  } catch (e) {
    req.log.error({ err: e }, "[GET admin/library/sections]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/library/sections", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const { titleAr, titleEn, icon, color, order, isGeneral } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof titleAr !== "string" || !titleAr.trim()) { res.status(400).json({ error: "titleAr required" }); return; }
  try {
    const [row] = await db.insert(librarySectionsTable).values({
      titleAr: titleAr.trim(),
      titleEn: typeof titleEn === "string" ? titleEn.trim() : "",
      icon: typeof icon === "string" && icon.trim() ? icon.trim() : "📚",
      color: typeof color === "string" && color.trim() ? color.trim() : "#1abc9c",
      order: typeof order === "number" ? order : 0,
      isGeneral: isGeneral === true,
    }).returning();
    res.status(201).json({ ...row, resources: [] });
  } catch (e) {
    req.log.error({ err: e }, "[POST admin/library/sections]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/library/sections/:id", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { titleAr, titleEn, icon, color, order, isGeneral } = (req.body ?? {}) as Record<string, unknown>;
  const updates: Record<string, unknown> = {};
  if (typeof titleAr === "string" && titleAr.trim()) updates.titleAr = titleAr.trim();
  if (typeof titleEn === "string") updates.titleEn = titleEn.trim();
  if (typeof icon === "string" && icon.trim()) updates.icon = icon.trim();
  if (typeof color === "string" && color.trim()) updates.color = color.trim();
  if (typeof order === "number") updates.order = order;
  if (typeof isGeneral === "boolean") updates.isGeneral = isGeneral;
  try {
    const [row] = await db.update(librarySectionsTable).set(updates).where(eq(librarySectionsTable.id, id)).returning();
    if (!row) { res.status(404).json({ error: "Not found" }); return; }
    res.json(row);
  } catch (e) {
    req.log.error({ err: e }, "[PATCH admin/library/sections/:id]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/library/sections/:id", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(librarySectionsTable).where(eq(librarySectionsTable.id, id));
    res.status(204).end();
  } catch (e) {
    req.log.error({ err: e }, "[DELETE admin/library/sections/:id]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Admin: library resources CRUD ─────────────────────────────────────────

router.post("/admin/library/resources", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const { sectionId, titleAr, titleEn, description, resourceType, url, order, relations } =
    (req.body ?? {}) as Record<string, unknown>;
  if (typeof sectionId !== "number") { res.status(400).json({ error: "sectionId required" }); return; }
  if (typeof titleAr !== "string" || !titleAr.trim()) { res.status(400).json({ error: "titleAr required" }); return; }
  try {
    const [resource] = await db.insert(libraryResourcesTable).values({
      sectionId,
      titleAr: titleAr.trim(),
      titleEn: typeof titleEn === "string" ? titleEn.trim() : "",
      description: typeof description === "string" ? description.trim() : "",
      resourceType: typeof resourceType === "string" ? resourceType.trim() : "link",
      url: typeof url === "string" ? url.trim() || null : null,
      order: typeof order === "number" ? order : 0,
    }).returning();
    // Insert relations
    const rels = Array.isArray(relations) ? relations as { relationType: string; relationKey: string }[] : [];
    if (rels.length > 0) {
      await db.insert(libraryResourceRelationsTable).values(
        rels.map(r => ({ resourceId: resource.id, relationType: r.relationType, relationKey: r.relationKey }))
      );
    }
    const insertedRels = rels.length
      ? await db.select().from(libraryResourceRelationsTable).where(eq(libraryResourceRelationsTable.resourceId, resource.id))
      : [];
    res.status(201).json({ ...resource, relations: insertedRels });
  } catch (e) {
    req.log.error({ err: e }, "[POST admin/library/resources]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/library/resources/:id", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { titleAr, titleEn, description, resourceType, url, order, relations } = (req.body ?? {}) as Record<string, unknown>;
  const updates: Record<string, unknown> = {};
  if (typeof titleAr === "string" && titleAr.trim()) updates.titleAr = titleAr.trim();
  if (typeof titleEn === "string") updates.titleEn = titleEn.trim();
  if (typeof description === "string") updates.description = description.trim();
  if (typeof resourceType === "string" && resourceType.trim()) updates.resourceType = resourceType.trim();
  if (url !== undefined) updates.url = typeof url === "string" ? url.trim() || null : null;
  if (typeof order === "number") updates.order = order;
  try {
    const [resource] = await db.update(libraryResourcesTable).set(updates).where(eq(libraryResourcesTable.id, id)).returning();
    if (!resource) { res.status(404).json({ error: "Not found" }); return; }
    // Replace relations if provided
    if (Array.isArray(relations)) {
      await db.delete(libraryResourceRelationsTable).where(eq(libraryResourceRelationsTable.resourceId, id));
      const rels = relations as { relationType: string; relationKey: string }[];
      if (rels.length > 0) {
        await db.insert(libraryResourceRelationsTable).values(
          rels.map(r => ({ resourceId: id, relationType: r.relationType, relationKey: r.relationKey }))
        );
      }
    }
    const updatedRels = await db.select().from(libraryResourceRelationsTable).where(eq(libraryResourceRelationsTable.resourceId, id));
    res.json({ ...resource, relations: updatedRels });
  } catch (e) {
    req.log.error({ err: e }, "[PATCH admin/library/resources/:id]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/library/resources/:id", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (!Number.isFinite(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(libraryResourcesTable).where(eq(libraryResourcesTable.id, id));
    res.status(204).end();
  } catch (e) {
    req.log.error({ err: e }, "[DELETE admin/library/resources/:id]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Admin: library resource blocks CRUD ───────────────────────────────────

router.get("/admin/library/resources/:resourceId/blocks", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawId = Array.isArray(req.params.resourceId) ? req.params.resourceId[0] : req.params.resourceId;
  const resourceId = parseInt(rawId, 10);
  if (!Number.isFinite(resourceId)) { res.status(400).json({ error: "Invalid resourceId" }); return; }
  try {
    const blocks = await db.select().from(libraryResourceBlocksTable)
      .where(eq(libraryResourceBlocksTable.resourceId, resourceId))
      .orderBy(asc(libraryResourceBlocksTable.order), asc(libraryResourceBlocksTable.id));
    res.json(blocks);
  } catch (e) {
    req.log.error({ err: e }, "[GET admin/library/resources/:resourceId/blocks]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/library/resources/:resourceId/blocks", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawId = Array.isArray(req.params.resourceId) ? req.params.resourceId[0] : req.params.resourceId;
  const resourceId = parseInt(rawId, 10);
  if (!Number.isFinite(resourceId)) { res.status(400).json({ error: "Invalid resourceId" }); return; }
  const { blockType, content, order } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof blockType !== "string" || !["text", "video", "link", "divider"].includes(blockType)) {
    res.status(400).json({ error: "blockType must be one of: text, video, link, divider" }); return;
  }
  try {
    const [block] = await db.insert(libraryResourceBlocksTable).values({
      resourceId,
      blockType,
      content: (typeof content === "object" && content !== null) ? content as Record<string, unknown> : {},
      order: typeof order === "number" ? order : 0,
    }).returning();
    res.status(201).json(block);
  } catch (e) {
    req.log.error({ err: e }, "[POST admin/library/resources/:resourceId/blocks]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/library/resources/:resourceId/blocks/:blockId", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawBlockId = Array.isArray(req.params.blockId) ? req.params.blockId[0] : req.params.blockId;
  const blockId = parseInt(rawBlockId, 10);
  if (!Number.isFinite(blockId)) { res.status(400).json({ error: "Invalid blockId" }); return; }
  const { content, order } = (req.body ?? {}) as Record<string, unknown>;
  const updates: Record<string, unknown> = {};
  if (typeof content === "object" && content !== null) updates.content = content;
  if (typeof order === "number") updates.order = order;
  try {
    const [block] = await db.update(libraryResourceBlocksTable).set(updates)
      .where(eq(libraryResourceBlocksTable.id, blockId)).returning();
    if (!block) { res.status(404).json({ error: "Not found" }); return; }
    res.json(block);
  } catch (e) {
    req.log.error({ err: e }, "[PATCH admin/library/resources/:resourceId/blocks/:blockId]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/library/resources/:resourceId/blocks/:blockId", async (req: AuthedRequest, res: Response): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rawBlockId = Array.isArray(req.params.blockId) ? req.params.blockId[0] : req.params.blockId;
  const blockId = parseInt(rawBlockId, 10);
  if (!Number.isFinite(blockId)) { res.status(400).json({ error: "Invalid blockId" }); return; }
  try {
    await db.delete(libraryResourceBlocksTable).where(eq(libraryResourceBlocksTable.id, blockId));
    res.status(204).end();
  } catch (e) {
    req.log.error({ err: e }, "[DELETE admin/library/resources/:resourceId/blocks/:blockId]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Initiative Dashboard: personalized library ────────────────────────────

router.get("/initiative-dashboard/:dashboardId/library", async (req: AuthedRequest, res: Response): Promise<void> => {
  const rawId = Array.isArray(req.params.dashboardId) ? req.params.dashboardId[0] : req.params.dashboardId;
  const dashboardId = parseInt(rawId, 10);
  if (!Number.isFinite(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const session = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);

  if (!session && !adminSession) { res.status(401).json({ error: "Unauthorized" }); return; }

  try {
    const dashRows = await db.select({
      id: initiativeDashboardsTable.id,
      type: initiativeDashboardsTable.type,
      tracks: initiativeDashboardsTable.tracks,
      initiativeId: initiativeDashboardsTable.initiativeId,
    }).from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);

    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const dash = dashRows[0];

    // Enforce dashboard access: admin bypass, otherwise require submitter or member
    if (!adminSession) {
      const initiativeRows = await db.select({ userId: initiativesTable.userId })
        .from(initiativesTable).where(eq(initiativesTable.id, dash.initiativeId)).limit(1);
      const isSubmitter = initiativeRows[0]?.userId === session!.userId;
      const memberRows = await db.select({ id: initiativeMembersTable.id })
        .from(initiativeMembersTable)
        .where(and(eq(initiativeMembersTable.dashboardId, dashboardId), eq(initiativeMembersTable.userId, session!.userId)))
        .limit(1);
      if (!isSubmitter && memberRows.length === 0) {
        res.status(403).json({ error: "Forbidden" }); return;
      }
    }
    const dashTracks: string[] = JSON.parse(dash.tracks || "[]");
    const dashType = dash.type || "";

    // Load all sections, resources, relations
    const sections = await db.select().from(librarySectionsTable).orderBy(asc(librarySectionsTable.order), asc(librarySectionsTable.id));
    const allResources = sections.length
      ? await db.select().from(libraryResourcesTable)
          .where(inArray(libraryResourcesTable.sectionId, sections.map(s => s.id)))
          .orderBy(asc(libraryResourcesTable.order), asc(libraryResourcesTable.id))
      : [];
    const resourceIds = allResources.map(r => r.id);
    const [allRelations, allBlocks] = await Promise.all([
      resourceIds.length
        ? db.select().from(libraryResourceRelationsTable)
            .where(inArray(libraryResourceRelationsTable.resourceId, resourceIds))
        : Promise.resolve([]),
      resourceIds.length
        ? db.select().from(libraryResourceBlocksTable)
            .where(inArray(libraryResourceBlocksTable.resourceId, resourceIds))
            .orderBy(asc(libraryResourceBlocksTable.order), asc(libraryResourceBlocksTable.id))
        : Promise.resolve([]),
    ]);

    const relsByResource = new Map<number, { relationType: string; relationKey: string }[]>();
    for (const rel of allRelations) {
      const arr = relsByResource.get(rel.resourceId) ?? [];
      arr.push({ relationType: rel.relationType, relationKey: rel.relationKey });
      relsByResource.set(rel.resourceId, arr);
    }

    const blocksByResource = new Map<number, (typeof allBlocks)[0][]>();
    for (const blk of allBlocks) {
      const arr = blocksByResource.get(blk.resourceId) ?? [];
      arr.push(blk);
      blocksByResource.set(blk.resourceId, arr);
    }

    const sectionById = new Map(sections.map(s => [s.id, s]));

    // Build enriched resources
    const enriched = allResources.map(r => ({
      ...r,
      relations: relsByResource.get(r.id) ?? [],
      blocks: blocksByResource.get(r.id) ?? [],
      section: sectionById.get(r.sectionId)!,
    }));

    // General: resources from sections marked isGeneral OR resources with no relations
    const generalResources = enriched.filter(r =>
      r.section.isGeneral || r.relations.length === 0
    );

    // Personalized: resources with at least one relation matching this dashboard's type or tracks
    const personalizedResources = enriched.filter(r => {
      if (r.section.isGeneral || r.relations.length === 0) return false;
      return r.relations.some((rel: { relationType: string; relationKey: string }) => {
        if (rel.relationType === "initiative_type" && rel.relationKey === dashType) return true;
        if (rel.relationType === "track" && dashTracks.includes(rel.relationKey)) return true;
        return false;
      });
    });

    // Group each set by section
    function groupBySection(resources: typeof enriched) {
      const map = new Map<number, { section: (typeof sections)[0]; resources: typeof enriched }>();
      for (const r of resources) {
        const existing = map.get(r.sectionId) ?? { section: r.section, resources: [] };
        existing.resources.push(r);
        map.set(r.sectionId, existing);
      }
      return Array.from(map.values());
    }

    res.json({
      general: groupBySection(generalResources),
      personalized: groupBySection(personalizedResources),
    });
  } catch (e) {
    req.log.error({ err: e }, "[GET initiative-dashboard library]");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
