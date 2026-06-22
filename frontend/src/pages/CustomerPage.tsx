import { useState, useEffect } from "react";
import { AppLayout } from "../AppLayout";
import { AddCustomerModal } from "../components/AddCustomerModal";
import type { Customer, ApiResponse } from "../types/api";

export function CustomersPage() {
  const [search, setSearch] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  function fetchCustomers() {
    const params = new URLSearchParams();
    if (search) params.set("search", search);

    setLoading(true);
    setError(null);

    fetch(`/api/v1/customers?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((json: ApiResponse<Customer[]>) => setCustomers(json.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this customer?")) return;
    const res = await fetch(`/api/v1/customers/${id}`, { method: "DELETE" });
    if (res.ok || res.status === 204) {
      fetchCustomers();
    } else {
      const json = await res.json().catch(() => null);
      alert(json?.error?.message ?? "Failed to delete customer");
    }
  }

  return (
    <AppLayout>
      <div className="px-8 py-6">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">Customers</h1>
            <p className="text-sm text-stone-500">Your regulars and their order history.</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
          >
            <span className="text-base leading-none">+</span> Add Customer
          </button>
        </div>

        <input
          type="text"
          placeholder="Search by name, phone or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-5 w-full max-w-xl rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm placeholder:text-stone-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
        />

        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          {loading ? (
            <div className="p-10 text-center text-sm text-stone-500">Loading…</div>
          ) : error ? (
            <div className="p-10 text-center text-sm text-red-600">
              Couldn't load customers: {error}
            </div>
          ) : customers.length === 0 ? (
            <div className="p-10 text-center text-sm text-stone-500">
              No customers found.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-400">
                <tr>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 font-medium">Phone</th>
                  <th className="px-6 py-3 font-medium">Joined</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-6 py-4 font-medium text-stone-900">{c.name}</td>
                    <td className="px-6 py-4 text-stone-500">{c.email ?? "—"}</td>
                    <td className="px-6 py-4 text-stone-700">{c.phone}</td>
                    <td className="px-6 py-4 text-stone-500">
                      {new Date(c.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="text-stone-400 hover:text-red-600"
                        aria-label="Delete customer"
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <AddCustomerModal
          onClose={() => setShowModal(false)}
          onCreated={() => {
            setShowModal(false);
            fetchCustomers();
          }}
        />
      )}
    </AppLayout>
  );
}