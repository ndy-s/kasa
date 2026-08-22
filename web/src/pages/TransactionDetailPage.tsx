import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getJournal, type Journal } from "../api/history";
import { errorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { Alert } from "../components/Alert";
import { Card } from "../components/Card";
import { MoneyAmount } from "../components/MoneyAmount";
import { Skeleton } from "../components/Skeleton";
import { maskId } from "../lib/format";

export function TransactionDetailPage() {
  const { entryId } = useParams<{ entryId: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [journal, setJournal] = useState<Journal | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !entryId) return;
    getJournal(token, entryId)
      .then(setJournal)
      .catch((err) => setError(errorMessage(err)));
  }, [token, entryId]);

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <button
        onClick={() => navigate(-1)}
        className="text-left text-sm text-slate-500 hover:underline dark:text-slate-400"
      >
        ← Back
      </button>
      <h1 className="text-xl font-semibold capitalize">
        {journal ? journal.type.replace(/_/g, " ") : "Transaction"}
      </h1>

      {error && <Alert message={error} />}
      {!journal && !error && <Skeleton className="h-56 w-full" />}

      {journal && (
        <Card className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Debits
              </p>
              <div className="mt-2 flex flex-col gap-3">
                {journal.lines
                  .filter((l) => l.direction === "debit")
                  .map((l, i) => (
                    <div key={i} className="text-sm">
                      <MoneyAmount value={l.amount} sign="neutral" />
                      <p className="font-mono text-xs text-slate-400">{maskId(l.account_id)}</p>
                    </div>
                  ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Credits
              </p>
              <div className="mt-2 flex flex-col gap-3">
                {journal.lines
                  .filter((l) => l.direction === "credit")
                  .map((l, i) => (
                    <div key={i} className="text-sm">
                      <MoneyAmount value={l.amount} sign="neutral" />
                      <p className="font-mono text-xs text-slate-400">{maskId(l.account_id)}</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
          <p className={`text-sm font-medium ${journal.balanced ? "text-positive" : "text-negative"}`}>
            {journal.balanced ? "Debits = credits ✓ this entry is balanced" : "Unbalanced ✗"}
          </p>
          <p className="font-mono text-xs text-slate-400">{entryId}</p>
        </Card>
      )}
    </div>
  );
}
