export function Alert({ message, variant = "error" }: { message: string; variant?: "error" | "info" }) {
  const styles =
    variant === "error"
      ? "border-red-200 bg-negative-bg text-negative dark:border-red-900"
      : "border-brand-100 bg-brand-50 text-brand-800 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-200";
  return (
    <div role="alert" className={`rounded-lg border px-4 py-3 text-sm ${styles}`}>
      {message}
    </div>
  );
}
