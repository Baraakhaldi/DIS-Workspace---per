import { Router, type Request, type Response } from "express";
import { eq, asc, desc } from "drizzle-orm";
import OpenAI from "openai";
import { db } from "@workspace/db";
import { conversations, messages } from "@workspace/db/schema";
import {
  initiativeDashboardsTable,
  initiativesTable,
  initiativeTeamPositionsTable,
  initiativeFinanceEntriesTable,
} from "@workspace/db/schema";
import { buildSystemPrompt } from "../lib/knowledgeBase";
import { lookupUserSession } from "./users";
import { lookupAdminSession } from "./adminAuth";
import { canUserReadDashboard } from "../lib/dashboardAccess";

if (!process.env.MINIMAX_API_KEY) {
  throw new Error("MINIMAX_API_KEY is not set. Add it to Replit Secrets.");
}

const minimax = new OpenAI({
  apiKey: process.env.MINIMAX_API_KEY,
  baseURL: process.env.MINIMAX_BASE_URL ?? "https://api.minimax.io/v1",
});

const MINIMAX_MODEL = process.env.MINIMAX_MODEL ?? "minimax-m3";

const router = Router();

function getChatIdentity(req: Request): { userId: number } | null {
  const userRaw = req.headers["x-user-token"];
  const userToken = Array.isArray(userRaw) ? userRaw[0] : userRaw;
  if (userToken) {
    const userSession = lookupUserSession(userToken);
    if (userSession) return { userId: userSession.userId };
  }
  const adminRaw = req.headers["x-admin-token"];
  const adminToken = Array.isArray(adminRaw) ? adminRaw[0] : adminRaw;
  if (adminToken) {
    const adminSession = lookupAdminSession(adminToken);
    if (adminSession) return { userId: -(adminSession.userId ?? 0) };
  }
  return null;
}

function hasAdminSession(req: Request): boolean {
  return !!lookupAdminSession(req.headers["x-admin-token"]);
}

/** Live dashboard data for the chatbot, or undefined if this person may not see the dashboard. */
async function buildDashboardContext(slug: string, userId: number, isAdmin: boolean): Promise<string | undefined> {
  try {
    const [dashboard] = await db
      .select()
      .from(initiativeDashboardsTable)
      .innerJoin(initiativesTable, eq(initiativeDashboardsTable.initiativeId, initiativesTable.id))
      .where(eq(initiativeDashboardsTable.slug, slug))
      .limit(1);

    if (!dashboard) return undefined;
    if (!isAdmin && !(await canUserReadDashboard(dashboard.initiative_dashboards.id, userId))) return undefined;

    const positions = await db
      .select()
      .from(initiativeTeamPositionsTable)
      .where(eq(initiativeTeamPositionsTable.dashboardId, dashboard.initiative_dashboards.id));

    const financeEntries = await db
      .select()
      .from(initiativeFinanceEntriesTable)
      .where(eq(initiativeFinanceEntriesTable.dashboardId, dashboard.initiative_dashboards.id))
      .limit(20);

    const d = dashboard.initiative_dashboards;
    const init = dashboard.initiatives;

    const teamSummary = positions
      .map((p) => `  - ${p.title} (${p.titleEn ?? ""})${p.assignedNameOverride ? `: ${p.assignedNameOverride}` : " (unassigned)"}`)
      .join("\n");

    const financeSummary = financeEntries
      .map(
        (f) =>
          `  - ${f.itemName} | ${f.category} | Qty: ${f.quantity} | Cost: ${f.cost} | Status: ${f.paymentStatus}`
      )
      .join("\n");

    const dashboardStatus = d.adminRejected ? "Rejected" : d.setupComplete ? "Active" : "Setup in Progress";

    return `Initiative: ${init.name}
Description: ${init.description ?? "N/A"}
Status: ${dashboardStatus}
Finance Rejected: ${d.adminRejected ? "Yes" : "No"}
Dashboard Locked: ${d.editingLocked ? "Yes" : "No"}${isAdmin ? `\nAdmin Notes: ${d.adminNotes || "None"}` : ""}

Team Positions (${positions.length}):
${teamSummary || "  No positions set up yet"}

Recent Finance Entries (${financeEntries.length}):
${financeSummary || "  No finance entries yet"}`;
  } catch {
    return undefined;
  }
}

function autoTitle(text: string): string {
  const cleaned = text.trim().replace(/\s+/g, " ");
  return cleaned.length <= 60 ? cleaned : cleaned.slice(0, 57) + "…";
}

// List conversations for the current user
router.get("/chat/conversations", async (req: Request, res: Response) => {
  const identity = getChatIdentity(req);
  if (!identity) {
    res.status(401).json({ error: "session_expired" });
    return;
  }

  const convs = await db
    .select()
    .from(conversations)
    .where(eq(conversations.userId, identity.userId))
    .orderBy(desc(conversations.updatedAt));

  const result = await Promise.all(
    convs.map(async (conv) => {
      const [last] = await db
        .select()
        .from(messages)
        .where(eq(messages.conversationId, conv.id))
        .orderBy(desc(messages.createdAt))
        .limit(1);
      return {
        id: conv.id,
        title: conv.title,
        language: conv.language,
        createdAt: conv.createdAt,
        updatedAt: conv.updatedAt,
        dashboardSlug: conv.dashboardSlug,
        lastMessage: last
          ? { role: last.role, content: last.content.slice(0, 100) }
          : null,
      };
    })
  );

  res.json(result);
});

router.post("/chat/conversations", async (req: Request, res: Response) => {
  const identity = getChatIdentity(req);
  if (!identity) {
    res.status(401).json({ error: "session_expired" });
    return;
  }

  const { dashboardSlug, language = "ar" } = req.body as {
    dashboardSlug?: string;
    language?: string;
  };

  const lang = language === "en" ? "en" : "ar";
  const defaultTitle = lang === "ar" ? "محادثة جديدة" : "New Conversation";

  const [conv] = await db
    .insert(conversations)
    .values({
      title: defaultTitle,
      userId: identity.userId,
      dashboardSlug: dashboardSlug ?? null,
      language: lang,
    })
    .returning();

  res.status(201).json(conv);
});

router.get("/chat/conversations/:id", async (req: Request, res: Response) => {
  const identity = getChatIdentity(req);
  if (!identity) {
    res.status(401).json({ error: "session_expired" });
    return;
  }

  const id = parseInt(req.params.id as string);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid conversation id" });
    return;
  }

  const [conv] = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
  if (!conv || conv.userId !== identity.userId) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(asc(messages.createdAt));

  res.json({ ...conv, messages: msgs });
});

router.post("/chat/conversations/:id/messages", async (req: Request, res: Response) => {
  const identity = getChatIdentity(req);
  if (!identity) {
    res.status(401).json({ error: "session_expired" });
    return;
  }

  const id = parseInt(req.params.id as string);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid conversation id" });
    return;
  }

  const { content, language } = req.body as { content?: string; language?: string };
  if (!content?.trim()) {
    res.status(400).json({ error: "Message content is required" });
    return;
  }

  const [conv] = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
  if (!conv || conv.userId !== identity.userId) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const lang = (language === "en" ? "en" : conv.language === "en" ? "en" : "ar") as "ar" | "en";

  await db.insert(messages).values({ conversationId: id, role: "user", content: content.trim() });

  const history = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(asc(messages.createdAt));

  // Auto-title from the first user message
  const userMsgs = history.filter((m) => m.role === "user");
  const defaultTitle = lang === "ar" ? "محادثة جديدة" : "New Conversation";
  const needsTitle = conv.title === defaultTitle || conv.title === "Platform Chat" || conv.title.startsWith("Dashboard:");
  if (userMsgs.length === 1 && needsTitle) {
    await db
      .update(conversations)
      .set({ title: autoTitle(content.trim()), updatedAt: new Date() })
      .where(eq(conversations.id, id));
  } else {
    await db
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, id));
  }

  const dashboardContext = conv.dashboardSlug
    ? await buildDashboardContext(conv.dashboardSlug, identity.userId, hasAdminSession(req))
    : undefined;

  const systemPrompt = buildSystemPrompt(lang, dashboardContext);

  const chatMessages = [
    { role: "system" as const, content: systemPrompt },
    ...history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullResponse = "";
  try {
    const stream = await minimax.chat.completions.create({
      model: MINIMAX_MODEL,
      messages: chatMessages,
      stream: true,
    });

    let pending = "";
    let inThink = false;

    for await (const chunk of stream) {
      const token = chunk.choices[0]?.delta?.content;
      if (!token) continue;

      pending += token;
      let output = "";

      while (pending.length > 0) {
        if (inThink) {
          const endIdx = pending.indexOf("</think>");
          if (endIdx !== -1) {
            pending = pending.slice(endIdx + 8);
            inThink = false;
          } else {
            if (pending.length > 8) pending = pending.slice(pending.length - 8);
            break;
          }
        } else {
          const startIdx = pending.indexOf("<think>");
          if (startIdx !== -1) {
            output += pending.slice(0, startIdx);
            pending = pending.slice(startIdx + 7);
            inThink = true;
          } else {
            let partialLen = 0;
            const tag = "<think>";
            for (let j = 1; j < tag.length; j++) {
              if (pending.endsWith(tag.slice(0, j))) partialLen = j;
            }
            output += pending.slice(0, pending.length - partialLen);
            pending = pending.slice(pending.length - partialLen);
            break;
          }
        }
      }

      if (output) {
        fullResponse += output;
        res.write(`data: ${JSON.stringify({ content: output })}\n\n`);
      }
    }

    if (!inThink && pending) {
      fullResponse += pending;
      res.write(`data: ${JSON.stringify({ content: pending })}\n\n`);
    }

    await db.insert(messages).values({
      conversationId: id,
      role: "assistant",
      content: fullResponse,
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: "Failed to get AI response" })}\n\n`);
  } finally {
    res.end();
  }
});

export default router;
