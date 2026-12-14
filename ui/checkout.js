import { request } from "./client.js";
export async function checkout(fail, event) {
  event("ui/checkout.js", "Clique em finalizar");
  await request(fail, event);
}
