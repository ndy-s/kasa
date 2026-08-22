import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const navItems = [
  { to: "/", label: "Accounts", end: true },
  { to: "/transfer", label: "Transfer", end: false },
  { to: "/loans", label: "Loans", end: false },
  { to: "/learn", label: "Learn", end: false },
];

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-brand-800 text-white"
      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
  }`;
}

function mobileNavLinkClass({ isActive }: { isActive: boolean }) {
  return `flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium ${
    isActive ? "text-brand-800 dark:text-brand-200" : "text-slate-500 dark:text-slate-400"
  }`;
}

export function AppLayout() {
  const { logout } = useAuth();

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col">
      <header className="hidden items-center justify-between border-b border-slate-200 px-6 py-4 md:flex dark:border-slate-800">
        <span className="text-lg font-semibold text-brand-900 dark:text-brand-100">Kasa</span>
        <nav className="flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={logout}
          className="text-sm font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
        >
          Log out
        </button>
      </header>

      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3 md:hidden dark:border-slate-800">
        <span className="text-lg font-semibold text-brand-900 dark:text-brand-100">Kasa</span>
        <button
          onClick={logout}
          className="text-sm font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
        >
          Log out
        </button>
      </header>

      <main className="flex-1 px-4 py-6 pb-24 md:px-6 md:pb-10">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 flex border-t border-slate-200 bg-white md:hidden dark:border-slate-800 dark:bg-slate-900">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={mobileNavLinkClass}>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
