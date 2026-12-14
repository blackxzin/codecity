import { insert } from "../data/store.js";
import { total } from "./price.js";
export async function place(id, emit) {
  const amount = total(2, 4900);
  await emit("domain/order.js", "Calcular total · R$ " + amount / 100);
  await insert(id, amount, emit);
}
