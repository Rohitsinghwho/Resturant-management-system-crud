import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "../AppLayout";
import type { Customer, ApiResponse } from "../types/api";

interface DraftItem {
  itemName: string;
  quantity: number;
  unitPrice: number;
}

export function CreateOrderPage() {
  const navigate = useNavigate();

  const [customerMode, setCustomerMode] = useState<"existing" | "new">("existing");

  // Existing-customer search
  const [customerSearch, setCustomerSearch] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // New-customer fields
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");

  // Items
  const [items, setItems] = useState<DraftItem[]>([
    { itemName: "", quantity: 1, unitPrice: 0 },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (customerMode !== "existing") return;
    const params = new URLSearchParams();
    if (customerSearch) params.set("search", customerSearch);

    fetch(`/api/v1/customers?${params.toString()}`)
      .then((res) => res.json())
      .then((json: ApiResponse<Customer[]>) => setCustomers(json.data))
      .catch(() => setCustomers([]));
  }, [customerSearch, customerMode]);

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function addItem() {
    setItems((prev) => [...prev, { itemName: "", quantity: 1, unitPrice: 0 }]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  const validItems = items.filter((i) => i.itemName.trim() && i.quantity > 0);
  const orderTotal = validItems.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

  const canSubmit =
    validItems.length > 0 &&
    (customerMode === "existing"
      ? !!selectedCustomer
      : newName.trim() && newPhone.trim());

  async function handleCreateOrder() {
    setSubmitting(true);
    setError(null);

    const customerPayload =
      customerMode === "existing" && selectedCustomer
        ? {
            id: selectedCustomer.id,
            name: selectedCustomer.name,
            email: selectedCustomer.email,
            phone: selectedCustomer.phone,
          }
        : {
            id: null,
            name: newName,
            phone: newPhone,
            email: newEmail || null,
          };

    try {
      const res = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: customerPayload,
          items: validItems,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message ?? "Failed to create order");
      navigate(`/orders/${json.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppLayout>
      <div className="px-8 py-6">
        <button
          onClick={() => navigate("/")}
          className="mb-3 text-sm text-stone-500 hover:text-stone-700"
        >
          ← Back to orders
        </button>
        <h1 className="text-2xl font-semibold text-stone-900">Create order</h1>
        <p className="mb-6 text-sm text-stone-500">
          Add a customer and line items to place a new order.
        </p>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          {/* Left: customer + items */}
          <div className="space-y-6">
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="mb-3 font-semibold text-stone-900">Customer</h2>

              <div className="mb-4 inline-flex rounded-lg border border-stone-300 bg-stone-100 p-1">
                <button
                  onClick={() => setCustomerMode("existing")}
                  className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                    customerMode === "existing"
                      ? "bg-white text-stone-900 shadow-sm"
                      : "text-stone-500"
                  }`}
                >
                  Existing
                </button>
                <button
                  onClick={() => setCustomerMode("new")}
                  className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                    customerMode === "new"
                      ? "bg-white text-stone-900 shadow-sm"
                      : "text-stone-500"
                  }`}
                >
                  New customer
                </button>
              </div>

              {customerMode === "existing" ? (
                <div>
                  <input
                    type="text"
                    placeholder="Search customers by name, phone or email..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="mb-3 w-full rounded-lg border border-stone-300 px-4 py-2.5 text-sm placeholder:text-stone-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                  />
                  <div className="max-h-72 space-y-2 overflow-y-auto">
                    {customers.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedCustomer(c)}
                        className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                          selectedCustomer?.id === c.id
                            ? "border-orange-400 bg-orange-50"
                            : "border-stone-200 hover:bg-stone-50"
                        }`}
                      >
                        <p className="font-medium text-stone-900">{c.name}</p>
                        <p className="text-stone-500">
                          {c.phone}
                          {c.email ? ` · ${c.email}` : ""}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Full name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-4 py-2.5 text-sm placeholder:text-stone-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-4 py-2.5 text-sm placeholder:text-stone-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                  />
                  <input
                    type="email"
                    placeholder="Email (optional)"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-4 py-2.5 text-sm placeholder:text-stone-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                  />
                </div>
              )}
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="mb-3 font-semibold text-stone-900">Items</h2>
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Item name"
                      value={item.itemName}
                      onChange={(e) => updateItem(idx, { itemName: e.target.value })}
                      className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm placeholder:text-stone-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(idx, { quantity: Number(e.target.value) })
                      }
                      className="w-20 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                    />
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      placeholder="Price"
                      value={item.unitPrice}
                      onChange={(e) =>
                        updateItem(idx, { unitPrice: Number(e.target.value) })
                      }
                      className="w-24 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                    />
                    <button
                      onClick={() => removeItem(idx)}
                      disabled={items.length === 1}
                      className="px-2 text-stone-400 hover:text-red-600 disabled:opacity-30"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={addItem}
                className="mt-3 text-sm font-medium text-orange-700 hover:text-orange-800"
              >
                + Add item
              </button>
            </div>
          </div>

          {/* Right: summary */}
          <div className="h-fit rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="mb-4 font-semibold text-stone-900">Summary</h2>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-stone-500">Line items</span>
              <span className="font-medium text-stone-900">{validItems.length}</span>
            </div>
            <div className="mb-4 flex justify-between text-sm">
              <span className="text-stone-500">Order total</span>
              <span className="font-semibold text-stone-900">
                ₹{orderTotal.toFixed(0)}
              </span>
            </div>

            {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

            <button
              onClick={handleCreateOrder}
              disabled={!canSubmit || submitting}
              className="w-full rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
            >
              {submitting ? "Creating…" : "Create order"}
            </button>
            <p className="mt-2 text-center text-xs text-stone-400">
              New orders start as Confirmed.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}