import { Link, useLocation } from "react-router-dom";
import type { ReactNode } from "react";

function FlameIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M12 2c1 3-2 4-2 7a4 4 0 0 0 8 0c0-1-.5-2-1-2.5.5 2-1 3-2 3-1.5 0-2-1.5-1-3-2 1-3 3-3 5a5 5 0 0 0 10 0c0-5-4-6-4-9.5 0-1-.3-2-.5-2.5C16 3 17 5 17 7c0 4-3 6-3 9 0 2.8 2.2 5 5 5s5-2.2 5-5c0-6-7-9-7-14-1.5 1-3 2.5-3 5 0 1.5.5 2.5 1 3.5-1.5-.5-2-2-2-3.5 0-2 1-3.5 2-5-3 0-5 2-5 5z" />
    </svg>
  );
}

function NavLink({ to, label, icon }: { to: string; label: string; icon: ReactNode }) {
  const location = useLocation();
  const isActive =
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        isActive
          ? "bg-orange-100 text-orange-900"
          : "text-stone-600 hover:bg-stone-100"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}

function OrdersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5">
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 7h6M9 11h6M9 15h4" strokeLinecap="round" />
    </svg>
  );
}

function CustomersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5">
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" strokeLinecap="round" />
      <circle cx="17" cy="9" r="2.3" />
      <path d="M16 14.2c2.3.4 4 2.3 4 5.8" strokeLinecap="round" />
    </svg>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-stone-50">
      <aside className="flex w-64 flex-col border-r border-stone-200 bg-white px-4 py-5">
        <div className="mb-6 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-600 text-white">
            <FlameIcon />
          </div>
          <div>
            <p className="text-sm font-semibold text-stone-900">Spice Garden</p>
            <p className="text-xs text-stone-500">Order Ops</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          <NavLink to="/" label="Orders" icon={<OrdersIcon />} />
          <NavLink to="/customers" label="Customers" icon={<CustomersIcon />} />
        </nav>

        <p className="mt-auto px-2 text-xs text-stone-400">Internal ops tool · v1</p>
      </aside>

      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}