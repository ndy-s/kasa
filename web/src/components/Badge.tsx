const styles: Record<string, string> = {
  active: "bg-positive-bg text-positive",
  paid: "bg-positive-bg text-positive",
  ok: "bg-positive-bg text-positive",
  pending: "bg-warning-bg text-warning",
  frozen: "bg-warning-bg text-warning",
  due: "bg-warning-bg text-warning",
  rejected: "bg-warning-bg text-warning",
  overdue: "bg-negative-bg text-negative",
  unexpected: "bg-negative-bg text-negative",
  closed: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};

export function Badge({ status }: { status: string }) {
  const style = styles[status] ?? "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ${style}`}>
      {status}
    </span>
  );
}
