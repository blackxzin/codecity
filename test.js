import test from "node:test";
import assert from "node:assert/strict";
import { supported, analyze } from "./analyze.js";
import { orders } from "./api/orders.js";
test("resolve JS, TS, ciclos e Python sem executar", () => {
  const graph = analyze([
    ["a.js", "throw Error(); require('./b')"],
    ["b.ts", "import './a.js'"],
    ["src/app.py", "from .store import save"],
    ["src/store.py", ""],
  ]);
  assert.deepEqual(
    graph.map((n) => n.links),
    [["b.ts"], ["a.js"], ["src/store.py"], []],
  );
  assert.equal(supported("node_modules/pkg/index.js"), false);
});
test("SQLite aceita pedido e recusa ID duplicado", async () => {
  const events = [];
  const emit = (...e) => events.push(e);
  await orders(false, emit);
  assert.equal(events.at(-1)[1], "Pedido gravado");
  await orders(true, emit);
  assert.match(events.at(-1)[1], /UNIQUE/);
});
