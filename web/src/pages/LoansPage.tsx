import { useState, type FormEvent } from "react";
import { getSchedule, originateLoan, repay, type Installment, type Loan } from "../api/loans";
import { errorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { Alert } from "../components/Alert";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Glossary } from "../components/Glossary";
import { Input } from "../components/Input";
import { MoneyAmount } from "../components/MoneyAmount";
import { formatDate } from "../lib/format";

export function LoansPage() {
  const { token } = useAuth();
  const [depositAccountId, setDepositAccountId] = useState("");
  const [principal, setPrincipal] = useState("12000000.00");
  const [termMonths, setTermMonths] = useState(12);
  const [loan, setLoan] = useState<Loan | null>(null);
  const [schedule, setSchedule] = useState<Installment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadSchedule(loanId: string) {
    if (!token) return;
    setSchedule(await getSchedule(token, loanId));
  }

  async function originate(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setSubmitting(true);
    try {
      const l = await originateLoan(token, depositAccountId, principal, termMonths);
      setLoan(l);
      await loadSchedule(l.id);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function payNext() {
    if (!token || !loan) return;
    setError(null);
    setSubmitting(true);
    try {
      await repay(token, loan.id);
      await loadSchedule(loan.id);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Loans</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          <Glossary term="Amortization">A loan</Glossary> pays the same total installment every month. Early
          installments are mostly interest on the large remaining balance; later ones are mostly principal, until
          the last installment pays the balance to exactly zero.
        </p>
      </div>

      {error && <Alert message={error} />}

      {!loan && (
        <Card>
          <form onSubmit={originate} className="flex flex-col gap-4">
            <Input
              label="Deposit account ID"
              placeholder="Disburses into it, repays out of it"
              value={depositAccountId}
              onChange={(e) => setDepositAccountId(e.target.value)}
              required
            />
            <Input label="Principal" value={principal} onChange={(e) => setPrincipal(e.target.value)} required />
            <Input
              label="Term (months)"
              type="number"
              min={1}
              value={termMonths}
              onChange={(e) => setTermMonths(Number(e.target.value))}
              required
            />
            <Button type="submit" disabled={submitting}>
              {submitting ? "Originating…" : "Originate loan"}
            </Button>
          </form>
        </Card>
      )}

      {loan && (
        <Card className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">
                <MoneyAmount value={loan.principal} sign="neutral" /> over {loan.term_months} months at{" "}
                {loan.interest_rate_bps / 100}% p.a.
              </p>
              <p className="text-xs text-slate-400">Loan {loan.id.slice(0, 8)}</p>
            </div>
            <Badge status={loan.status} />
          </div>
          <Button onClick={payNext} disabled={submitting || loan.status === "closed"} className="self-start">
            {submitting ? "Paying…" : "Pay next installment"}
          </Button>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 text-left text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-medium">#</th>
                  <th className="py-2 pr-3 font-medium">Due</th>
                  <th className="py-2 pr-3 text-right font-medium">Principal</th>
                  <th className="py-2 pr-3 text-right font-medium">Interest</th>
                  <th className="py-2 pr-3 text-right font-medium">Total</th>
                  <th className="py-2 pr-3 text-right font-medium">Balance</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {schedule.map((inst) => (
                  <tr key={inst.number}>
                    <td className="py-2 pr-3">{inst.number}</td>
                    <td className="py-2 pr-3">{formatDate(inst.due_date)}</td>
                    <td className="py-2 pr-3 text-right">
                      <MoneyAmount value={inst.principal} sign="neutral" />
                    </td>
                    <td className="py-2 pr-3 text-right">
                      <MoneyAmount value={inst.interest} sign="neutral" />
                    </td>
                    <td className="py-2 pr-3 text-right">
                      <MoneyAmount value={inst.total} sign="neutral" />
                    </td>
                    <td className="py-2 pr-3 text-right">
                      <MoneyAmount value={inst.balance} sign="neutral" />
                    </td>
                    <td className="py-2">
                      <Badge status={inst.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
