import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";

const variants: Record<Variant, string> = {
  primary: "bg-brand-800 text-white hover:bg-brand-900 disabled:bg-brand-200 disabled:text-brand-400",
  secondary:
    "bg-white text-brand-800 border border-slate-300 hover:bg-slate-50 disabled:text-slate-400 " +
    "dark:bg-slate-900 dark:text-brand-200 dark:border-slate-700 dark:hover:bg-slate-800",
  danger: "bg-negative text-white hover:bg-red-700 disabled:bg-red-200",
  ghost:
    "text-brand-800 hover:bg-brand-50 disabled:text-slate-400 dark:text-brand-200 dark:hover:bg-slate-800",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
