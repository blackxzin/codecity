export function total(quantity, cents) {
  if (!Number.isSafeInteger(quantity) || quantity < 1)
    throw Error("Quantidade inválida");
  return quantity * cents;
}
