import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getBalances, listAccounts, openAccount, type Account, type Balances } from "../api/accounts";
import { errorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { Alert } from "../components/Alert";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { EmptyState } from "../components/EmptyState";
import { MoneyAmount } from "../components/MoneyAmount";
import { Skeleton } from "../components/Skeleton";
import { maskId } from "../lib/format";

type AccountWithBalance = Account & { balances?: Balances };

export function DashboardPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<AccountWithBalance[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      const list = await listAccounts(token);
      const withBalances = await Promise.all(
        list.map(async (acc) => {
          try {
            return { ...acc, balances: await getBalances(token, acc.id) };
          } catch {
            return acc;
          }
        }),
      );
      setAccounts(withBalances);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [token]);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  async function openFirstAccount() {
    if (!token) return;
    setOpening(true);
    setError(null);
    try {
      await openAccount(token, "SAV");
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setOpening(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Your accounts</h1>
        {accounts && accounts.length > 0 && (
          <Button variant="secondary" onClick={openFirstAccount} disabled={opening}>
            {opening ? "Opening…" : "+ New account"}
          </Button>
        )}
      </div>

      {error && <Alert message={error} />}

      {accounts === null && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      )}

      {accounts?.length === 0 && (
        <EmptyState
          title="No accounts yet"
          description="Open a savings account to start depositing, transferring, and earning interest."
          action={
            <Button onClick={openFirstAccount} disabled={opening}>
              {opening ? "Opening…" : "Open a savings account"}
            </Button>
          }
        />
      )}

      {accounts && accounts.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {accounts.map((acc) => (
            <Card
              key={acc.id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/accounts/${acc.id}`)}
              onKeyDown={(e) => e.key === "Enter" && navigate(`/accounts/${acc.id}`)}
              className="cursor-pointer transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Savings · {maskId(acc.id)}</p>
                  <p className="mt-2 text-2xl font-semibold">
                    {acc.balances ? <MoneyAmount value={acc.balances.available} /> : <span className="text-slate-400">—</span>}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">Available balance</p>
                </div>
                <Badge status={acc.status} />
              </div>
            </Card>
          ))}
        </div>
      )}

      {accounts && accounts.length > 0 && (
        <div className="flex gap-3">
          <Link to="/transfer">
            <Button>Transfer money</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
