import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { AppLayout } from "../AppLayout";
import { StatusBadge } from "../components/Statusbadge";
import type { OrderDetails, OrderStatus, ApiResponse } from "../types/api";

const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  function fetchOrder() {
    if (!orderId) return;
    setLoading(true);
    setError(null);

    fetch(`/api/v1/orders/${orderId}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((json: ApiResponse<OrderDetails>) => setOrder(json.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  async function handleStatusChange(next: OrderStatus) {
    if (!orderId) return;
    setUpdating(true);
    setUpdateError(null);

    try {
      const res = await fetch(`/api/v1/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error?.message ?? "Failed to update status");
      }
      fetchOrder();
    } catch (err) {
      setUpdateError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="p-10 text-center text-sm text-stone-500">Loading order…</div>
      </AppLayout>
    );
  }

  if (error || !order) {
    return (
      <AppLayout>
        <div className="p-10 text-center text-sm text-red-600">
          Couldn't load this order{error ? `: ${error}` : ""}.
        </div>
      </AppLayout>
    );
  }

  const nextOptions = NEXT_STATUS[order.status];

  return (
    <AppLayout>
      <div className="px-8 py-6">
        <Link to="/" className="text-sm text-stone-500 hover:text-stone-700">
          ← Back to orders
        </Link>
        <div className="mt-2 mb-6 flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-stone-900">{order.orderNumber}</h1>
          <StatusBadge status={order.status} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-400">
                  <tr>
                    <th className="px-6 py-3 font-medium">Item</th>
                    <th className="px-6 py-3 font-medium">Qty</th>
                    <th className="px-6 py-3 font-medium">Unit price</th>
                    <th className="px-6 py-3 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {order.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 text-stone-900">{item.itemName}</td>
                      <td className="px-6 py-4 text-stone-600">{item.quantity}</td>
                      <td className="px-6 py-4 text-stone-600">
                        ₹{item.unitPrice.toFixed(0)}
                      </td>
                      <td className="px-6 py-4 font-medium text-stone-900">
                        ₹{item.totalPrice.toFixed(0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-stone-200 bg-stone-50">
                    <td colSpan={3} className="px-6 py-4 text-right font-medium text-stone-600">
                      Total
                    </td>
                    <td className="px-6 py-4 font-semibold text-stone-900">
                      ₹{order.totalAmount.toFixed(0)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="mb-2 font-semibold text-stone-900">Customer</h2>
              <p className="text-sm text-stone-700">{order.customer.name}</p>
              <p className="text-sm text-stone-500">{order.customer.phone}</p>
              {order.customer.email && (
                <p className="text-sm text-stone-500">{order.customer.email}</p>
              )}
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="mb-3 font-semibold text-stone-900">Update status</h2>
              {nextOptions.length === 0 ? (
                <p className="text-sm text-stone-500">
                  This order is in a final state — no further changes possible.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {nextOptions.map((next) => (
                    <button
                      key={next}
                      disabled={updating}
                      onClick={() => handleStatusChange(next)}
                      className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
                    >
                      Mark as {next}
                    </button>
                  ))}
                </div>
              )}
              {updateError && <p className="mt-2 text-sm text-red-600">{updateError}</p>}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}