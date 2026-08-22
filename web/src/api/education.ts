import { api } from "./client";

export type ScenarioStep = { action: string; result: string; detail: string };
export type ScenarioRun = { scenario: string; steps: ScenarioStep[] };

export function runScenario(token: string, name: string) {
  return api<ScenarioRun>(`/education/scenarios/${name}/run`, token, { method: "POST" });
}
