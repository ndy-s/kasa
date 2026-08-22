import { api } from "./client";

export type Loan = {
  id: string;
  deposit_account_id: string;
  principal: string;
  term_months: number;
  interest_rate_bps: number;
  status: string;
  disbursed_at: string;
};

export type Installment = {
  number: number;
  due_date: string;
  principal: string;
  interest: string;
  total: string;
  balance: string;
  status: string;
};

export function originateLoan(token: string, depositAccountId: string, principal: string, termMonths: number) {
  return api<Loan>("/loans", token, {
    method: "POST",
    body: JSON.stringify({
      product_code: "PL",
      deposit_account_id: depositAccountId,
      principal,
      term_months: termMonths,
    }),
  });
}

export function getLoan(token: string, loanId: string) {
  return api<Loan>(`/loans/${loanId}`, token);
}

export function getSchedule(token: string, loanId: string) {
  return api<Installment[]>(`/loans/${loanId}/schedule`, token);
}

export function repay(token: string, loanId: string) {
  return api<{ entry_id: string }>(`/loans/${loanId}/repay`, token, { method: "POST" });
}
