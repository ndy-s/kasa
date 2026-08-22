import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { listAccounts, type Account } from "../api/accounts";
import { transfer } from "../api/transfers";
import { errorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Input } from "../components/Input";
import { MoneyAmount } from "../components/MoneyAmount";
import { maskId } from "../lib/format";

type Step = "form" | "review" | "receipt";

export function TransferPage() {
  const { token } = useAuth();

  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [fromAccountId, setFromAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [amount, setAmount] = useState("");

  const [step, setStep] = useState<Step>("form");
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const [entryId, setEntryId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const list = await listAccounts(token);
      setAccounts(list);
      setFromAccountId((prev) => prev || list[0]?.id || "");
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [token]);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  function proceedToReview(e: FormEvent) {
    e.preventDefault();
    setError(null);
    // A fresh key per review means a genuinely new request; going back to edit and
    // reviewing again gets a new key too, so only an accidental double-click on
    // "Confirm & send" (same key) gets deduped by the backend.
    setIdempotencyKey(crypto.randomUUID());
    setStep("review");
  }

  function editDetails() {
    setIdempotencyKey(null);
    setStep("form");
  }

  async function confirm() {
    if (!token || !idempotencyKey) return;
    setSubmitting(true);
    setError(null);
    try {
      const { entry_id } = await transfer(token, fromAccountId, toAccountId, amount, idempotencyKey);
      setEntryId(entry_id);
      setStep("receipt");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "receipt" && entryId) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-positive-bg text-2xl text-positive">
          ✓
        </div>
        <h1 className="text-xl font-semibold">Transfer sent</h1>
        <p className="text-slate-500 dark:text-slate-400">
          {amount} moved from {maskId(fromAccountId)} to {maskId(toAccountId)}.
        </p>
        <Card className="w-full text-left text-sm">
          <p className="text-slate-500 dark:text-slate-400">Reference</p>
          <p className="font-mono text-xs">{entryId}</p>
        </Card>
        <div className="flex gap-3">
          <Link to={`/transactions/${entryId}`}>
            <Button variant="secondary">Inspect journal</Button>
          </Link>
          <Link to="/">
            <Button>Back to accounts</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (step === "review") {
    const fromAccount = accounts?.find((a) => a.id === fromAccountId);
    return (
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <h1 className="text-xl font-semibold">Review transfer</h1>
        <Card className="flex flex-col gap-4">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">From</span>
            <span>Savings · {maskId(fromAccountId)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">To</span>
            <span>{maskId(toAccountId)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-4 text-base font-semibold dark:border-slate-800">
            <span>Amount</span>
            <MoneyAmount value={`${amount} ${fromAccount?.currency ?? "IDR"}`} sign="negative" />
          </div>
        </Card>
        {error && <Alert message={error} />}
        <p className="text-xs text-slate-400">
          This moves money immediately and cannot be undone from here. Double-check the destination account.
        </p>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={editDetails} disabled={submitting}>
            Edit
          </Button>
          <Button onClick={confirm} disabled={submitting} className="flex-1">
            {submitting ? "Sending…" : "Confirm & send"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <h1 className="text-xl font-semibold">Transfer money</h1>
      {error && <Alert message={error} />}
      <Card>
        <form onSubmit={proceedToReview} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">From</label>
            <select
              value={fromAccountId}
              onChange={(e) => setFromAccountId(e.target.value)}
              required
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {accounts?.map((a) => (
                <option key={a.id} value={a.id}>
                  Savings · {maskId(a.id)}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="To account ID"
            placeholder="Recipient's account ID"
            value={toAccountId}
            onChange={(e) => setToAccountId(e.target.value)}
            required
          />
          <Input
            label="Amount"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <Button type="submit" disabled={!accounts || accounts.length === 0}>
            Review transfer
          </Button>
          {accounts?.length === 0 && (
            <p className="text-xs text-slate-400">
              You need an account before you can transfer. Open one from the dashboard.
            </p>
          )}
        </form>
      </Card>
    </div>
  );
}
