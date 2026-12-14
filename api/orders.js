import { place } from "../domain/order.js";
import { randomUUID } from "node:crypto";
export async function orders(fail, emit) {
  await emit("api/orders.js", "Receber pedido");
  await place(fail ? "demo" : randomUUID(), emit);
}
