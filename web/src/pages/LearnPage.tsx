import { useState } from "react";
import { runScenario, type ScenarioRun } from "../api/education";
import { errorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { Alert } from "../components/Alert";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { glossaryTerms } from "../lib/glossaryTerms";

const scenarios = [
  { name: "insufficient-funds", label: "Insufficient funds" },
  { name: "reversal", label: "Reversal" },
];

export function LearnPage() {
  const { token } = useAuth();
  const [running, setRunning] = useState<string | null>(null);
  const [result, setResult] = useState<ScenarioRun | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(name: string) {
    if (!token) return;
    setRunning(name);
    setError(null);
    setResult(null);
    try {
      setResult(await runScenario(token, name));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRunning(null);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold">Learn</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Kasa runs a real double-entry ledger underneath. These scenarios exercise the actual banking logic and
          show you what happened step by step.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {scenarios.map((s) => (
          <Button key={s.name} variant="secondary" onClick={() => run(s.name)} disabled={running !== null}>
            {running === s.name ? "Running…" : `Run: ${s.label}`}
          </Button>
        ))}
      </div>

      {error && <Alert message={error} />}

      {result && (
        <Card className="flex flex-col gap-3">
          <p className="text-sm font-semibold capitalize">{result.scenario.replace(/-/g, " ")}</p>
          <ol className="flex flex-col gap-3">
            {result.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <Badge status={step.result} />
                <div>
                  <p className="font-medium">{step.action}</p>
                  <p className="text-slate-500 dark:text-slate-400">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      )}

      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-500 dark:text-slate-400">Glossary</h2>
        <Card className="grid gap-4 sm:grid-cols-2">
          {Object.entries(glossaryTerms).map(([term, definition]) => (
            <div key={term}>
              <p className="text-sm font-medium">{term}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{definition}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
