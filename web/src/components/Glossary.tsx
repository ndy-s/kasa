import type { ReactNode } from "react";
import { glossaryTerms } from "../lib/glossaryTerms";

/** Wraps text in a dotted underline that reveals a banking-term definition on hover/focus. */
export function Glossary({ term, children }: { term: string; children: ReactNode }) {
  const definition = glossaryTerms[term];
  return (
    <span
      title={definition ?? term}
      className="cursor-help border-b border-dotted border-slate-400 dark:border-slate-500"
    >
      {children}
    </span>
  );
}
