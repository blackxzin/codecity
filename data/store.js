import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:");
db.exec(
  "CREATE TABLE orders(id TEXT PRIMARY KEY, cents INTEGER); INSERT INTO orders VALUES ('demo',9800)",
);
const write = db.prepare("INSERT INTO orders VALUES (?,?)");
export async function insert(id, cents, emit) {
  await emit("data/store.js", "SQLite · INSERT INTO orders");
  try {
    write.run(id, cents);
  } catch (error) {
    return emit("data/store.js", error.message, true);
  }
  await emit("data/store.js", "Pedido gravado");
}
