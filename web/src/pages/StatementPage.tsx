import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getStatement, type Statement } from "../api/statement";
import { errorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { EmptyState } from "../components/EmptyState";
import { Input } from "../components/Input";
import { MoneyAmount } from "../components/MoneyAmount";
import { formatDate } from "../lib/format";

function defaultFrom(): string {
  const d = new Date();
  d.setDate(1);
  return d.toISOString().slice(0, 10);
}
function defaultTo(): string {
  return new Date().toISOString().slice(0, 10);
}

export function StatementPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [from, setFrom] = useState(defaultFrom());
  const [to, setTo] = useState(defaultTo());
  const [statement, setStatement] = useState<Statement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!token || !id) return;
    setLoading(true);
    setError(null);
    try {
      setStatement(await getStatement(token, id, from, to));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <button
          onClick={() => navigate(`/accounts/${id}`)}
          className="text-sm text-slate-500 hover:underline dark:text-slate-400"
        >
          ← Account
        </button>
        <h1 className="mt-1 text-xl font-semibold">Statement</h1>
      </div>

      <Card>
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
          <div className="w-40">
            <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} required />
          </div>
          <div className="w-40">
            <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} required />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Loading…" : "Generate"}
          </Button>
        </form>
      </Card>

      {error && <Alert message={error} />}

      {statement && statement.lines.length === 0 && <EmptyState title="No activity in this period" />}

      {statement && statement.lines.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 text-left text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Direction</th>
                <th className="px-5 py-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr>
                <td className="px-5 py-3 text-slate-500 dark:text-slate-400" colSpan={3}>
                  Opening balance
                </td>
                <td className="px-5 py-3 text-right">
                  <MoneyAmount value={statement.opening} />
                </td>
              </tr>
              {statement.lines.map((line, i) => (
                <tr key={i}>
                  <td className="px-5 py-3">{formatDate(line.booking_date)}</td>
                  <td className="px-5 py-3 capitalize">{line.type.replace(/_/g, " ")}</td>
                  <td className="px-5 py-3 capitalize">{line.direction}</td>
                  <td className="px-5 py-3 text-right">
                    <MoneyAmount value={line.amount} sign={line.direction === "credit" ? "positive" : "negative"} />
                  </td>
                </tr>
              ))}
              <tr className="font-semibold">
                <td className="px-5 py-3" colSpan={3}>
                  Closing balance
                </td>
                <td className="px-5 py-3 text-right">
                  <MoneyAmount value={statement.closing} />
                </td>
              </tr>
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
