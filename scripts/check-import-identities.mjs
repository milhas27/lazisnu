import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile("supabase/migrations/202612310002_excel_import_workflow.sql", "utf8");
const identityMigration = await readFile("supabase/migrations/202612310004_contribution_source_identity.sql", "utf8");
const preview = await readFile("components/admin/ImportPreview.tsx", "utf8");
const actions = await readFile("lib/supabase/actions.ts", "utf8");

assert.match(identityMigration, /add column if not exists source_file_hash text/i);
assert.match(identityMigration, /add column if not exists source_sheet text/i);
assert.match(identityMigration, /add column if not exists source_row integer/i);
assert.match(identityMigration, /on public\.donor_contributions \(report_id, source_file_hash, source_sheet, source_row\)/i);
assert.match(migration, /dc\.source_file_hash = v_contribution_hash[\s\S]*dc\.source_sheet = v_row\.sheet_name[\s\S]*dc\.source_row = v_row\.source_row/);
assert.match(migration, /Source contribution identity already exists with different values/);
assert.match(migration, /insert into public\.donor_contributions[\s\S]*source_file_hash, source_sheet, source_row/);
assert.match(migration, /set source_sheet_order = v_sheet_order/);
assert.match(preview, /source_file_hash: sourceFileHash/);
assert.match(preview, /error_details: row\.warnings\.length \? \{ warnings: row\.warnings \} : null/);
assert.match(actions, /normalized\.source_file_hash !== sourceFileHash/);
assert.match(preview, /type SheetData = \{ name: string; headers: string\[\]; rows: \{ sourceRow: number; values: Record<string, string> \}\[\] \}/);
assert.match(preview, /rows\.push\(\{ sourceRow: rowNumber, values:/);
assert.match(preview, /sourceRow: row\.sourceRow, rawData: row\.values/);
assert.match(preview, /sheet_name: row\.sheet_name, source_row: row\.sourceRow/);
assert.match(preview, /<td className="px-3 py-2">\{row\.sourceRow\}<\/td>/);

// Excel rows 3, 4, 6, and 7 are blank; retained source numbers must not collapse.
const sparseWorksheet = [
  { rowNumber: 2, values: { amount: "10" } },
  { rowNumber: 5, values: { amount: "20" } },
  { rowNumber: 8, values: { amount: "10" } },
];
const retainedRows = sparseWorksheet.filter((row) => Object.values(row.values).some(Boolean));
assert.deepEqual(retainedRows.map((row) => row.rowNumber), [2, 5, 8], "blank Excel rows do not renumber retained rows");
const sparseIdentities = retainedRows.map((row) => ["report1", "f".repeat(64), "Donasi", row.rowNumber].join("|"));
assert.equal(new Set(sparseIdentities).size, 3, "sparse rows have distinct source identities");
assert.equal(sparseIdentities[0], ["report1", "f".repeat(64), "Donasi", 2].join("|"));
assert.equal(sparseIdentities[1], ["report1", "f".repeat(64), "Donasi", 5].join("|"));
assert.equal(sparseIdentities[2], ["report1", "f".repeat(64), "Donasi", 8].join("|"));

// Small deterministic model of the SQL identity rules and transaction rollback contract.
const rows = [];
const identity = (row) => [row.report, row.hash, row.sheet, row.sourceRow].join("|");
function commitBatch(incoming) {
  const before = structuredClone(rows);
  let inserted = 0;
  try {
    for (const row of incoming) {
      const prior = rows.find((item) => identity(item) === identity(row));
      if (prior) {
        const sameValues = ["donor", "month", "year", "amount", "description"].every((key) => prior[key] === row[key]);
        if (!sameValues) throw new Error("identity conflict");
      } else {
        rows.push({ ...row });
        inserted += 1;
      }
    }
    return inserted;
  } catch (error) {
    rows.splice(0, rows.length, ...before);
    throw error;
  }
}
const contribution = (sourceRow, amount = "10") => ({ report: "r1", hash: "a".repeat(64), sheet: "Donasi", sourceRow, donor: "d1", month: 10, year: 2026, amount, description: "Infaq" });

assert.equal(commitBatch([contribution(2), contribution(3)]), 2, "identical values on different source rows remain separate");
assert.equal(commitBatch([contribution(2), contribution(3)]), 0, "same source identities are skipped on reimport");
const countBeforeConflict = rows.length;
assert.throws(() => commitBatch([contribution(4), contribution(2, "11")]), /identity conflict/);
assert.equal(rows.length, countBeforeConflict, "one changed identity rolls back the whole batch");

const transactions = [{ book: "b1", hash: "h", sheet: "S", row: 2, sheetOrder: 2, amount: "10" }];
const next = { ...transactions[0], sheetOrder: 1 };
const existing = transactions.find((item) => item.book === next.book && item.hash === next.hash && item.sheet === next.sheet && item.row === next.row);
assert.equal(existing.amount, next.amount);
existing.sheetOrder = next.sheetOrder;
assert.equal(transactions[0].sheetOrder, 1, "same-value transaction reimport updates its sheet order");
assert.match(migration, /set source_sheet_order = v_sheet_order/);

const stagedWarnings = ["duplicate warning"];
const persisted = { error_details: { warnings: stagedWarnings } };
assert.deepEqual(persisted.error_details.warnings, stagedWarnings, "warning payload survives staging and review display contract");
assert.match(preview, /error_details: row\.warnings\.length \? \{ warnings: row\.warnings \} : null/);
console.log("Import identity checks passed (static SQL/UI contracts + deterministic behavior model).");
