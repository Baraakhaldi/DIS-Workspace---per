import { logger } from "./logger.js";
import type { InitiativeFinanceEntry } from "@workspace/db";

const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
const AIRTABLE_FINANCE_TABLE = process.env.AIRTABLE_FINANCE_TABLE ?? "Finance";

export function isAirtableConfigured(): boolean {
  return Boolean(AIRTABLE_API_KEY && AIRTABLE_BASE_ID);
}

function tableUrl(): string {
  return `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${encodeURIComponent(AIRTABLE_FINANCE_TABLE)}`;
}

function num(s: string | null | undefined): number | null {
  if (s === null || s === undefined || s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function entryToFields(entry: InitiativeFinanceEntry, initiativeName?: string | null): Record<string, unknown> {
  return {
    "Entry ID": entry.id,
    "Dashboard ID": entry.dashboardId,
    "Initiative Name": initiativeName ?? null,
    "Item": entry.itemName ?? "",
    "Category": entry.category ?? "",
    "Quantity": num(entry.quantity),
    "Cost": num(entry.cost),
    "Total": num(entry.total),
    "Payment Type": entry.paymentType || null,
    "Payment Status": entry.paymentStatus || null,
    "Paid From": entry.paidFrom || null,
    "IBAN": entry.iban ?? "",
    "Recipient Name": entry.recipientName ?? "",
    "Responsible Person": entry.responsiblePerson ?? "",
    "Attachment URL": entry.attachmentUrl || null,
    "Approval Status": entry.approvalStatus || null,
    "Created At": entry.createdAt instanceof Date ? entry.createdAt.toISOString() : entry.createdAt,
    "Updated At": entry.updatedAt instanceof Date ? entry.updatedAt.toISOString() : entry.updatedAt,
  };
}

// Tracks whether the optional "Initiative Name" column exists in the Airtable
// "Finance" table. We can't read the schema (PAT lacks schema:read), so we
// detect support lazily: the first UNKNOWN_FIELD_NAME error flips this to
// false and all subsequent writes strip the field. The moment the user adds
// the column in Airtable, the next process restart will pick it up.
let initiativeNameSupported = true;

function stripInitiativeName(body: unknown): unknown {
  if (!body || typeof body !== "object") return body;
  const b = body as { records?: Array<{ fields?: Record<string, unknown> }> };
  if (!Array.isArray(b.records)) return body;
  return {
    ...b,
    records: b.records.map(r => {
      if (!r.fields) return r;
      const { ["Initiative Name"]: _omit, ...rest } = r.fields;
      void _omit;
      return { ...r, fields: rest };
    }),
  };
}

async function airtableRequest(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<unknown> {
  if (!isAirtableConfigured()) throw new Error("Airtable not configured");
  const send = async (payload: unknown) => fetch(`${tableUrl()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${AIRTABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });

  let outgoing = initiativeNameSupported ? body : stripInitiativeName(body);
  let res = await send(outgoing);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    // If Airtable rejects only because the optional "Initiative Name" column
    // hasn't been added yet, transparently retry once without that field and
    // remember for future calls.
    if (
      initiativeNameSupported &&
      res.status === 422 &&
      /UNKNOWN_FIELD_NAME[\s\S]*Initiative Name/i.test(text)
    ) {
      logger.warn(
        "[airtable] 'Initiative Name' column missing; retrying without it. Add a single-line text field named 'Initiative Name' in the Finance table to enable initiative-name mirroring.",
      );
      initiativeNameSupported = false;
      outgoing = stripInitiativeName(body);
      res = await send(outgoing);
      if (!res.ok) {
        const t2 = await res.text().catch(() => "");
        throw new Error(`Airtable ${method} ${path} failed: ${res.status} ${t2}`);
      }
      return res.json();
    }
    throw new Error(`Airtable ${method} ${path} failed: ${res.status} ${text}`);
  }
  return res.json();
}

async function findRecordIdByEntryId(entryId: number): Promise<string | null> {
  try {
    const params = new URLSearchParams({
      filterByFormula: `{Entry ID} = ${entryId}`,
      maxRecords: "1",
      pageSize: "1",
    });
    const data = await airtableRequest("GET", `?${params.toString()}`) as {
      records: Array<{ id: string }>;
    };
    return data.records?.[0]?.id ?? null;
  } catch {
    return null;
  }
}

export async function pushFinanceEntry(entry: InitiativeFinanceEntry, initiativeName?: string | null): Promise<string | null> {
  if (!isAirtableConfigured()) return null;
  try {
    const fields = entryToFields(entry, initiativeName);
    // Idempotency: prefer stored recordId; otherwise look up by Entry ID so
    // a previous successful Airtable push followed by a failed local DB
    // update never produces duplicate Airtable rows on retry.
    let recordId = entry.airtableRecordId;
    if (!recordId) recordId = await findRecordIdByEntryId(entry.id);
    if (recordId) {
      await airtableRequest("PATCH", "", {
        records: [{ id: recordId, fields }],
        typecast: true,
      });
      return recordId;
    }
    const created = await airtableRequest("POST", "", {
      records: [{ fields }],
      typecast: true,
    }) as { records: Array<{ id: string }> };
    return created.records?.[0]?.id ?? null;
  } catch (err) {
    logger.error({ err, entryId: entry.id }, "[airtable] pushFinanceEntry failed");
    return null;
  }
}

export interface BulkPushResult {
  recordIdByEntryId: Map<number, string>;
  pushed: number;
  failed: number;
}

// Batches creates/updates in groups of 10 (Airtable's per-request limit) and
// throttles to stay under the 5 req/sec quota.
export async function pushFinanceEntriesBulk(entries: InitiativeFinanceEntry[], initiativeName?: string | null): Promise<BulkPushResult> {
  const result: BulkPushResult = { recordIdByEntryId: new Map(), pushed: 0, failed: 0 };
  if (!isAirtableConfigured() || entries.length === 0) return result;

  const toCreate: InitiativeFinanceEntry[] = [];
  const toUpdate: InitiativeFinanceEntry[] = [];

  for (const e of entries) {
    let recordId = e.airtableRecordId;
    if (!recordId) recordId = await findRecordIdByEntryId(e.id);
    if (recordId) {
      result.recordIdByEntryId.set(e.id, recordId);
      toUpdate.push({ ...e, airtableRecordId: recordId });
    } else {
      toCreate.push(e);
    }
    await new Promise(r => setTimeout(r, 220)); // ~4.5 req/sec
  }

  for (let i = 0; i < toUpdate.length; i += 10) {
    const slice = toUpdate.slice(i, i + 10);
    try {
      await airtableRequest("PATCH", "", {
        records: slice.map(e => ({ id: e.airtableRecordId!, fields: entryToFields(e, initiativeName) })),
        typecast: true,
      });
      result.pushed += slice.length;
    } catch (err) {
      logger.error({ err, count: slice.length }, "[airtable] bulk PATCH failed");
      result.failed += slice.length;
    }
    await new Promise(r => setTimeout(r, 220));
  }

  for (let i = 0; i < toCreate.length; i += 10) {
    const slice = toCreate.slice(i, i + 10);
    try {
      const created = await airtableRequest("POST", "", {
        records: slice.map(e => ({ fields: entryToFields(e, initiativeName) })),
        typecast: true,
      }) as { records: Array<{ id: string; fields: Record<string, unknown> }> };
      created.records?.forEach((rec, idx) => {
        const entry = slice[idx];
        if (entry && rec.id) result.recordIdByEntryId.set(entry.id, rec.id);
      });
      result.pushed += slice.length;
    } catch (err) {
      logger.error({ err, count: slice.length }, "[airtable] bulk POST failed");
      result.failed += slice.length;
    }
    await new Promise(r => setTimeout(r, 220));
  }

  return result;
}

export async function deleteFinanceEntry(airtableRecordId: string | null): Promise<void> {
  if (!isAirtableConfigured() || !airtableRecordId) return;
  try {
    await airtableRequest("DELETE", `/${airtableRecordId}`);
  } catch (err) {
    logger.error({ err, airtableRecordId }, "[airtable] deleteFinanceEntry failed");
  }
}

export interface AirtableFinanceRow {
  recordId: string;
  entryId: number | null;
  dashboardId: number | null;
  fields: Record<string, unknown>;
}

// Maps an Airtable row's editable fields back to the local DB shape.
// Returns null for fields that should not be touched (server-managed:
// approvalStatus, dashboardId, createdByUserId, timestamps).
export function airtableRowToLocalUpdate(row: AirtableFinanceRow): {
  itemName?: string;
  category?: string;
  quantity?: string;
  cost?: string;
  total?: string;
  paymentType?: string;
  paymentStatus?: string;
  paidFrom?: string | null;
  iban?: string | null;
  recipientName?: string | null;
  responsiblePerson?: string | null;
  attachmentUrl?: string | null;
} {
  const f = row.fields;
  const out: Record<string, unknown> = {};
  const setStr = (k: string, src: string) => {
    const v = f[src];
    if (typeof v === "string") out[k] = v;
    else if (typeof v === "number") out[k] = String(v);
  };
  const setNullableStr = (k: string, src: string) => {
    const v = f[src];
    if (v === null || v === undefined || v === "") out[k] = null;
    else if (typeof v === "string") out[k] = v;
    else if (typeof v === "number") out[k] = String(v);
  };
  setStr("itemName", "Item");
  setStr("category", "Category");
  setStr("quantity", "Quantity");
  setStr("cost", "Cost");
  setStr("total", "Total");
  setStr("paymentType", "Payment Type");
  setStr("paymentStatus", "Payment Status");
  setNullableStr("paidFrom", "Paid From");
  setNullableStr("iban", "IBAN");
  setNullableStr("recipientName", "Recipient Name");
  setNullableStr("responsiblePerson", "Responsible Person");
  setNullableStr("attachmentUrl", "Attachment URL");
  return out;
}

export async function listFinanceRows(dashboardId?: number): Promise<AirtableFinanceRow[]> {
  if (!isAirtableConfigured()) return [];
  const all: AirtableFinanceRow[] = [];
  let offset: string | undefined;
  do {
    const params = new URLSearchParams({ pageSize: "100" });
    if (offset) params.set("offset", offset);
    if (dashboardId !== undefined) {
      params.set("filterByFormula", `{Dashboard ID} = ${dashboardId}`);
    }
    const data = await airtableRequest("GET", `?${params.toString()}`) as {
      records: Array<{ id: string; fields: Record<string, unknown> }>;
      offset?: string;
    };
    for (const r of data.records ?? []) {
      const entryIdRaw = r.fields["Entry ID"];
      const dashIdRaw = r.fields["Dashboard ID"];
      all.push({
        recordId: r.id,
        entryId: typeof entryIdRaw === "number" ? entryIdRaw : null,
        dashboardId: typeof dashIdRaw === "number" ? dashIdRaw : null,
        fields: r.fields,
      });
    }
    offset = data.offset;
  } while (offset);
  return all;
}
