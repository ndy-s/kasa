import { api } from "./client";

export type AccountStatus = "pending" | "active" | "frozen" | "closed";

export type Account = {
  id: string;
  status: AccountStatus;
  currency: string;
};

export type Balances = {
  ledger: string;
  holds: string;
  available: string;
};

export function listAccounts(token: string) {
  return api<Account[]>("/accounts", token);
}

export function getAccount(token: string, id: string) {
  return api<Account>(`/accounts/${id}`, token);
}

export function getBalances(token: string, id: string) {
  return api<Balances>(`/accounts/${id}/balances`, token);
}

export function openAccount(token: string, productCode: string) {
  return api<Account>("/accounts", token, {
    method: "POST",
    body: JSON.stringify({ product_code: productCode }),
  });
}

export function deposit(token: string, accountId: string, amount: string) {
  return api<{ entry_id: string }>(`/accounts/${accountId}/deposit`, token, {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
}

export function withdraw(token: string, accountId: string, amount: string) {
  return api<{ entry_id: string }>(`/accounts/${accountId}/withdraw`, token, {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
}
