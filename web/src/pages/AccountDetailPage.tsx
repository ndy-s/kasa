import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deposit, getAccount, getBalances, withdraw, type Account, type Balances } from "../api/accounts";
import { listTransactions, type TransactionEntry } from "../api/history";
import { errorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { Alert } from "../components/Alert";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { EmptyState } from "../components/EmptyState";
import { Input } from "../components/Input";
import { MoneyAmount } from "../components/MoneyAmount";
import { Skeleton } from "../components/Skeleton";
import { Glossary } from "../components/Glossary";
import { formatDate, maskId } from "../lib/format";

type Mode = null | "deposit" | "withdraw";

export function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [account, setAccount] = useState<Account | null>(null);
  const [balances, setBalances] = useState<Balances | null>(null);
  const [transactions, setTransactions] = useState<TransactionEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<Mode>(null);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!token || !id) return;
    setError(null);
    try {
      const [acc, bal, tx] = await Promise.all([
        getAccount(token, id),
        getBalances(token, id),
        listTransactions(token, id, { limit: 20 }),
      ]);
      setAccount(acc);
      setBalances(bal);
      setTransactions(tx);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [token, id]);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  async function submitAmount(e: FormEvent) {
    e.preventDefault();
    if (!token || !id || !mode) return;
    setSubmitting(true);
    setError(null);
    try {
      if (mode === "deposit") await deposit(token, id, amount);
      else await withdraw(token, id, amount);
      setAmount("");
      setMode(null);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (!account || !balances) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const hasHold = balances.holds !== `0.00 ${account.currency}` && balances.holds !== `0 ${account.currency}`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate("/")}
            className="text-sm text-slate-500 hover:underline dark:text-slate-400"
          >
            ← Accounts
          </button>
          <h1 className="mt-1 text-xl font-semibold">Savings · {maskId(account.id)}</h1>
        </div>
        <Badge status={account.status} />
      </div>

      {error && <Alert message={error} />}

      <Card>
        <div className="flex flex-wrap gap-8">
          <div>
            <Glossary term="Available balance">
              <p className="text-sm text-slate-500 dark:text-slate-400">Available</p>
            </Glossary>
            <p className="mt-1 text-3xl font-semibold">
              <MoneyAmount value={balances.available} />
            </p>
          </div>
          <div>
            <Glossary term="Ledger balance">
              <p className="text-sm text-slate-500 dark:text-slate-400">Ledger</p>
            </Glossary>
            <p className="mt-1 text-3xl font-semibold text-slate-500 dark:text-slate-400">
              <MoneyAmount value={balances.ledger} />
            </p>
          </div>
        </div>
        {hasHold && (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            <Glossary term="Hold">Available</Glossary> is {balances.holds} lower than Ledger from an active hold.
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={() => setMode("deposit")}>Deposit</Button>
          <Button variant="secondary" onClick={() => setMode("withdraw")}>
            Withdraw
          </Button>
          <Link to="/transfer">
            <Button variant="secondary">Transfer</Button>
          </Link>
          <Link to={`/accounts/${account.id}/statement`}>
            <Button variant="ghost">Statement</Button>
          </Link>
        </div>

        {mode && (
          <form
            onSubmit={submitAmount}
            className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-800"
          >
            <div className="w-40">
              <Input
                label={mode === "deposit" ? "Deposit amount" : "Withdraw amount"}
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting…" : "Confirm"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setMode(null);
                setAmount("");
              }}
            >
              Cancel
            </Button>
          </form>
        )}
      </Card>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-500 dark:text-slate-400">Recent activity</h2>
        {transactions === null && <Skeleton className="h-40 w-full" />}
        {transactions?.length === 0 && (
          <EmptyState title="No activity yet" description="Deposits, withdrawals, and transfers will show up here." />
        )}
        {transactions && transactions.length > 0 && (
          <Card className="divide-y divide-slate-100 p-0 dark:divide-slate-800">
            {transactions.map((tx) => (
              <Link
                key={tx.entry_id}
                to={`/transactions/${tx.entry_id}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <div>
                  <p className="text-sm font-medium capitalize text-slate-800 dark:text-slate-100">
                    {tx.type.replace(/_/g, " ")}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{tx.description}</p>
                </div>
                <p className="text-xs text-slate-400">{formatDate(tx.booking_date)}</p>
              </Link>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}
