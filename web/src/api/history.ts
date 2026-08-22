import { api } from "./client";

export type TransactionEntry = {
  entry_id: string;
  type: string;
  description: string;
  booking_date: string;
};

export function listTransactions(
  token: string,
  accountId: string,
  opts?: { limit?: number; offset?: number },
) {
  const params = new URLSearchParams();
  if (opts?.limit) params.set("limit", String(opts.limit));
  if (opts?.offset) params.set("offset", String(opts.offset));
  const qs = params.toString();
  return api<TransactionEntry[]>(`/accounts/${accountId}/transactions${qs ? `?${qs}` : ""}`, token);
}

export type JournalLine = { account_id: string; direction: "debit" | "credit"; amount: string };
export type Journal = { entry_id: string; type: string; lines: JournalLine[]; balanced: boolean };

export function getJournal(token: string, entryId: string) {
  return api<Journal>(`/transactions/${entryId}/journal`, token);
}
