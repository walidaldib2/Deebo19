const assert = require("node:assert/strict");
const { webcrypto } = require("node:crypto");
require("fake-indexeddb/auto");

global.window = global;
global.crypto = webcrypto;
global.navigator = { userAgent: "DEEB local migration test", onLine: true };
global.localStorage = (() => {
  const values = new Map();
  return { getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key) };
})();
global.document = { hidden: false, addEventListener() {} };
global.addEventListener = () => {};

require("./db.js");

(async () => {
  const db = global.DebooDB;
  const roster = await db.save("daily_rosters", {
    branch_id: "branch-1", work_date: "2026-11-27", shift: "night"
  });
  const handover = await db.save("handovers", {
    branch_id: "branch-1", work_date: "2026-11-27", shift: "night", notes: "تسليم قديم"
  });
  const approved = await db.approve({ title: "تقرير قديم", branch_id: "branch-1" });
  await db.archiveReport({ title: "أرشيف محلي", html: "<p>Report</p>", report_type: "daily" });

  const before = await db.previewLocalTeamMigration();
  assert.equal(before.records, 2);
  assert.equal(before.approved_reports, 1);
  assert.equal(before.report_archives_local_only, 1);

  await db.setTeamContext({
    org_id: "22222222-2222-4222-8222-222222222222",
    user_id: "11111111-1111-4111-8111-111111111111",
    display_name: "مدير اختبار"
  });
  const migrated = await db.migrateLocalDataToTeam();
  assert.equal(migrated.records, 2);
  assert.equal(migrated.approved_reports, 1);
  assert.equal(migrated.attachments, 0);

  const queue = await db.syncQueueForPush(100);
  assert.ok(queue.some(x => x.record_id === roster.id && x.action === "create"));
  assert.ok(queue.some(x => x.record_id === handover.id && x.action === "handover_version"));
  assert.ok(queue.some(x => x.record_id === approved.id && x.action === "approve"));

  await db.migrateLocalDataToTeam();
  assert.equal((await db.syncQueueForPush(100)).length, queue.length,
    "Repeated migration must not enqueue duplicate legacy mutations");
  assert.equal((await db.getRecord(roster.id)).id, roster.id,
    "Migration must preserve the original local record");
  const after = await db.previewLocalTeamMigration();
  assert.equal(after.records, 0);
  assert.equal(after.approved_reports, 0);
  assert.equal(after.report_archives_local_only, 1);
  console.log("DEEB local team migration tests passed");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
