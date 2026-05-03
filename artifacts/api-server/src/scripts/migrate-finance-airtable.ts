import { db, initiativeFinanceEntriesTable, initiativeDashboardsTable, initiativesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { pushFinanceEntry } from "../lib/airtable.js";

async function main() {
  const rows = await db.select({
    entry: initiativeFinanceEntriesTable,
    initiativeName: initiativesTable.name,
  })
    .from(initiativeFinanceEntriesTable)
    .innerJoin(initiativeDashboardsTable, eq(initiativeDashboardsTable.id, initiativeFinanceEntriesTable.dashboardId))
    .innerJoin(initiativesTable, eq(initiativesTable.id, initiativeDashboardsTable.initiativeId));

  console.log(`Migrating ${rows.length} finance rows to 'Initiative Finance Tracker'...`);

  let ok = 0, fail = 0;
  for (const { entry, initiativeName } of rows) {
    const fresh = { ...entry, airtableRecordId: null };
    const recId = await pushFinanceEntry(fresh, initiativeName);
    if (recId) {
      await db.update(initiativeFinanceEntriesTable)
        .set({ airtableRecordId: recId })
        .where(eq(initiativeFinanceEntriesTable.id, entry.id));
      console.log(`  ok entry ${entry.id} (${entry.itemName}) -> ${recId} [${initiativeName}]`);
      ok++;
    } else {
      console.log(`  FAIL entry ${entry.id} (${entry.itemName})`);
      fail++;
    }
    await new Promise(r => setTimeout(r, 250));
  }
  console.log(`Done. ${ok} migrated, ${fail} failed.`);
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
