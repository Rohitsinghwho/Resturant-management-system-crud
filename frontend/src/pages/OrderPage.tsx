import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "../AppLayout";
import { StatusBadge } from "../components/Statusbadge";
import type { OrderDetails, OrderStatus, ApiResponse } from "../types/api";

const ALL_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PREPARING", label: "Preparing" },
  { value: "READY", label: "Ready" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function OrdersPage() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");

  const [orders, setOrders] = useState<OrderDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (search) params.set("search", search);

    setLoading(true);
    setError(null);

    fetch(`/api/v1/orders?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((json: ApiResponse<OrderDetails[]>) => setOrders(json.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [statusFilter, search]);

  return (
    <AppLayout>
      <div className="px-8 py-6">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">Orders</h1>
            <p className="text-sm text-stone-500">
              Track and manage every order across the kitchen.
            </p>
          </div>
          <button
            onClick={() => navigate("/orders/new")}
            className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
          >
            <span className="text-base leading-none">+</span> Create Order
          </button>
        </div>

        <input
          type="text"
          placeholder="Search by order number or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4 w-full max-w-xl rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm placeholder:text-stone-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
        />

        <div className="mb-5 flex flex-wrap gap-2">
          <button
            onClick={() => setStatusFilter("ALL")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              statusFilter === "ALL"
                ? "bg-orange-600 text-white"
                : "border border-stone-300 bg-white text-stone-600 hover:bg-stone-50"
            }`}
          >
            All
          </button>
          {ALL_STATUSES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setStatusFilter(value)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                statusFilter === value
                  ? "bg-orange-600 text-white"
                  : "border border-stone-300 bg-white text-stone-600 hover:bg-stone-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          {loading ? (
            <div className="p-10 text-center text-sm text-stone-500">
              Loading orders…
            </div>
          ) : error ? (
            <div className="p-10 text-center text-sm text-red-600">
              Couldn't load orders: {error}
            </div>
          ) : orders.length === 0 ? (
            <div className="p-10 text-center text-sm text-stone-500">
              No orders match these filters.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-400">
                <tr>
                  <th className="px-6 py-3 font-medium">Order</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Items</th>
                  <th className="px-6 py-3 font-medium">Total</th>
                  <th className="px-6 py-3 font-medium">Placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="cursor-pointer hover:bg-stone-50"
                    onClick={() => navigate(`/orders/${order.id}`)}
                  >
                    <td className="px-6 py-4 font-medium text-orange-700">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-4 text-stone-700">{order.customer.name}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 text-stone-500">{order.itemCount}</td>
                    <td className="px-6 py-4 font-semibold text-stone-900">
                      ₹{order.totalAmount.toFixed(0)}
                    </td>
                    <td className="px-6 py-4 text-stone-500">
                      {new Date(order.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  );
}