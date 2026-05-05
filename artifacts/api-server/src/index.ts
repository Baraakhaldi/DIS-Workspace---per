import app from "./app";
import { logger } from "./lib/logger";
import { db } from "@workspace/db";
import { initiativeBudgetSourcesTable } from "@workspace/db/schema";
import { eq, ne } from "drizzle-orm";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

// One-time backfill: normalize legacy budget source statuses to "approved".
// Budget-source approval workflow was removed; all sources are now auto-approved.
db.update(initiativeBudgetSourcesTable)
  .set({ approvalStatus: "approved" })
  .where(ne(initiativeBudgetSourcesTable.approvalStatus, "approved"))
  .then(result => { logger.info({ result }, "Budget source status backfill complete"); })
  .catch(err => { logger.warn({ err }, "Budget source status backfill failed (non-fatal)"); });

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
