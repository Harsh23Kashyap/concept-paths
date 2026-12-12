import assert from "node:assert/strict";
import fs from "node:fs";
import { inspect, validate } from "../website/engine.mjs";
const root = new URL("../", import.meta.url);
const rows = JSON.parse(
  fs.readFileSync(new URL("results/first-records.json", root)),
);
for (const r of rows) {
  const x = inspect(r);
  assert.equal(x.baseline, r.baseline.accepted);
  assert.equal(x.accepted, r.extension.accepted);
  assert.deepEqual(x.forward, r.extension.forward);
  assert.deepEqual(x.reverse, r.extension.reverse);
  const changed = {
    ...r,
    oracle: !r.oracle,
    baseline: { accepted: !r.baseline.accepted },
  };
  assert.deepEqual(inspect(changed), x);
}
assert.throws(() =>
  validate({
    iv: "A",
    dv: "D",
    edges: [
      ["A", "B", "causes"],
      ["B", "A", "causes"],
    ],
  }),
);
assert.throws(() => validate({ iv: "A", dv: "A", edges: [] }));
assert.throws(() =>
  validate({ iv: "A", dv: "D", edges: [["A", "A", "causes"]] }),
);
const graphs = JSON.parse(
  fs.readFileSync(new URL("website/graphs.json", root)),
);
const actual = new Set(rows.map((r) => JSON.stringify([r.cohort, r.edges])));
assert.equal(graphs.length, 1785);
assert.equal(
  new Set(graphs.map((g) => JSON.stringify([g.cohort, g.edges]))).size,
  1785,
);
for (const g of graphs) assert(actual.has(JSON.stringify([g.cohort, g.edges])));
console.log(
  `${rows.length} saved browser decisions and witness paths match; census projection and error cases pass.`,
);
