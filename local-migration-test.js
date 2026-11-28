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
  await db.save("daily_rosters", {
    branch_id: "branch-1", work_date: "2026-11-27", shift: "night", note: "تعديل أول"
  }, roster.id);
  await db.save("daily_rosters", {
    branch_id: "branch-1", work_date: "2026-11-27", shift: "night", note: "تعديل ثان"
  }, roster.id);
  const handover = await db.save("handovers", {
    branch_id: "branch-1", work_date: "2026-11-27", shift: "night", notes: "تسليم قديم"
  });
  const approved = await db.approve({ title: "تقرير قديم", branch_id: "branch-1" });
  await db.archiveReport({ title: "أرشيف محلي", html: "<p>Report</p>", report_type: "daily" });
  await db.saveRemoteAttachment({
    id: "remote-attachment-1", record_id: roster.id, storage_path: "org/record/remote-attachment-1",
    file_name: "remote.txt", mime_type: "text/plain", size_bytes: 1
  }, new Blob(["x"], { type: "text/plain" }));
  await db.applyRemoteSyncPage([{
    id: "remote-record-1", entity_type: "daily_rosters", payload: { branch_id: "branch-1" },
    branch_id: "branch-1", revision: 1, created_at: "2026-11-26T10:00:00.000Z"
  }]);
  await db.applyRemoteAuxData({
    approved_reports: [{
      id: "remote-approved-1", record_id: "remote-record-1", created_at: "2026-11-26T10:01:00.000Z"
    }],
    audit_logs: [{
      id: "remote-audit-1", record_id: "remote-record-1", action: "create",
      created_at: "2026-11-26T10:02:00.000Z", actor_label: "عضو آخر"
    }]
  });

  // A legacy audit event without a branch must remain local and must not block migration.
  const branchlessRecord = await db.save("memos", {
    work_date: "2026-11-27", note: "سجل محلي بلا فرع"
  });
  await db.setRecordServerRevision(branchlessRecord.id, 1);
  const branchlessAudit = (await db.audit(100)).find(x => x.record_id === branchlessRecord.id);
  assert.ok(branchlessAudit, "The branchless fixture must have an audit event");
  const localAuditIds = (await db.audit(100)).filter(x => !x.remote_synced_at).map(x => x.id);
  const before = await db.previewLocalTeamMigration();
  assert.equal(before.records, 2, "Server-synced records must not be counted as local legacy records");
  assert.equal(before.approved_reports, 1, "Server-synced approved reports must not be re-imported");
  assert.equal(before.attachments, 0, "Already-downloaded server attachments must not be treated as local legacy uploads");
  assert.equal(before.audit_logs, 5, "Only branch-authorized local audit events should be eligible for migration");
  assert.equal(before.audit_logs_local_only, 1, "Branchless audit events must be reported as local-only");
  assert.equal(before.report_archives_local_only, 1);

  await db.setTeamContext({
    org_id: "22222222-2222-4222-8222-222222222222",
    user_id: "11111111-1111-4111-8111-111111111111",
    display_name: "مدير اختبار"
  });
  const migrated = await db.migrateLocalDataToTeam();
  assert.equal(migrated.records, 2, "Only local legacy records should be queued");
  assert.equal(migrated.approved_reports, 1, "Only local approved reports should be queued");
  assert.equal(migrated.attachments, 0, "Remote-origin attachments must not be re-enqueued for upload");
  assert.equal(migrated.audit_logs, 2, "Older branch-authorized audit events not embedded in record/report mutations should be queued separately");
  assert.equal(migrated.audit_logs_local_only, 1, "Branchless audit events must remain local");

  const queue = await db.syncQueueForPush(100);
  assert.ok(queue.some(x => x.record_id === roster.id && x.action === "create"));
  assert.ok(queue.some(x => x.record_id === handover.id && x.action === "handover_version"));
  assert.ok(queue.some(x => x.record_id === approved.id && x.action === "approve"));
  assert.equal(queue.filter(x => x.action === "audit_import").length, 2);
  assert.ok(queue.every(x => x.action !== "audit_import" || x.snapshot.audit_log?.id === x.record_id));
  const queuedAuditIds = new Set(queue.flatMap(x => [x.snapshot?.audit?.id, x.snapshot?.audit_log?.id].filter(Boolean)));
  assert.ok(localAuditIds.filter(id => id !== branchlessAudit.id).every(id => queuedAuditIds.has(id)),
    "Every branch-authorized historical audit event must be present in a record/report mutation or its own audit-import mutation");
  assert.equal(queuedAuditIds.has(branchlessAudit.id), false,
    "Branchless historical audit events must never be queued for server import");

  await db.migrateLocalDataToTeam();
  assert.equal((await db.syncQueueForPush(100)).length, queue.length,
    "Repeated migration must not enqueue duplicate legacy mutations");
  assert.equal((await db.getRecord(roster.id)).id, roster.id,
    "Migration must preserve the original local record");
  const after = await db.previewLocalTeamMigration();
  assert.equal(after.records, 0);
  assert.equal((await db.getRecord("remote-record-1")).server_revision, 1,
    "Server-synced records must remain intact and excluded from local migration");
  assert.equal(after.approved_reports, 0);
  assert.equal(after.attachments, 0);
  assert.equal(after.audit_logs, 0);
  assert.equal(after.audit_logs_local_only, 1);
  assert.ok((await db.audit(100)).some(x => x.id === branchlessAudit.id),
    "Branchless audit events must remain stored locally after migration");
  assert.equal((await db.audit(100)).some(x => x.id === "remote-audit-1" && x.remote_synced_at),
    true, "Server-origin audit events must remain intact and excluded from local migration");
  assert.equal(after.report_archives_local_only, 1);
  console.log("DEEB local team migration tests passed");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
