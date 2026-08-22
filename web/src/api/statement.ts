import { api } from "./client";

export type StatementLine = {
  booking_date: string;
  type: string;
  direction: "debit" | "credit";
  amount: string;
};

export type Statement = {
  opening: string;
  lines: StatementLine[];
  closing: string;
};

export function getStatement(token: string, accountId: string, from: string, to: string) {
  return api<Statement>(`/accounts/${accountId}/statement?from=${from}&to=${to}`, token);
}
