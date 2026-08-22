import { api } from "./client";

export function transfer(
  token: string,
  fromAccountId: string,
  toAccountId: string,
  amount: string,
  idempotencyKey: string,
) {
  return api<{ entry_id: string }>("/transfers", token, {
    method: "POST",
    headers: { "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({ from_account_id: fromAccountId, to_account_id: toAccountId, amount }),
  });
}
