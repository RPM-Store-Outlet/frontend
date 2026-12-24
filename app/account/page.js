"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { getAddresses, getOrders } from "@/lib/orders";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/site-config";
import RequireAuth from "@/components/RequireAuth";
import PasswordInput from "@/components/PasswordInput";

function Account() {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user.name, email: user.email || "" });
  const [msg, setMsg] = useState({ text: "", ok: true });
  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwMsg, setPwMsg] = useState({ text: "", ok: true });

  useEffect(() => {
    getOrders().then(setOrders).catch(() => setOrders({ items: [], total: 0 }));
    getAddresses()
      .then((r) => setAddresses(r.items))
      .catch(() => {});
  }, []);

  async function save(e) {
    e.preventDefault();
    try {
      await updateProfile({ name: form.name.trim(), email: form.email.trim() || null });
      setEditing(false);
      setMsg({ text: "Profile updated ✓", ok: true });
    } catch (err) {
      setMsg({ text: err.message, ok: false });
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    try {
      await changePassword(pw.current, pw.next);
      setPw({ current: "", next: "" });
      setPwMsg({ text: "Password changed ✓", ok: true });
    } catch (err) {
      setPwMsg({ text: err.message, ok: false });
    }
  }

  async function removeAddress(id) {
    await api(`/addresses/${id}`, { method: "DELETE" }).catch(() => {});
    setAddresses((a) => a.filter((x) => x.id !== id));
  }

  function handleLogout() {
    logout();
    router.push("/");
  }

  const activeOrders = (orders?.items || []).filter((o) => o.status !== "cancelled");
  const totalSpent = activeOrders.reduce((s, o) => s + o.total, 0);

  return (
    <div className="container-page py-8 sm:py-12 max-w-4xl">
      <div className="flex items-center gap-4">
        <span className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-red to-[#7a020a] flex items-center justify-center font-heading text-3xl">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div>
          <h1 className="section-title text-4xl sm:text-5xl">Hi, {user.name.split(" ")[0]}</h1>
          <p className="text-sm text-white/50">
            Member since {new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-8">
        <Link href="/orders" className="card p-5 hover:border-brand-red/50">
          <p className="text-xs uppercase tracking-wider text-white/40">Orders</p>
          <p className="font-heading text-3xl mt-1">{orders ? orders.total : "…"}</p>
          <p className="text-xs text-brand-red font-semibold mt-1">View all →</p>
        </Link>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wider text-white/40">Total spent</p>
          <p className="font-heading text-3xl mt-1">{orders ? formatPrice(totalSpent) : "…"}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mt-4">
        <div className="card p-5 sm:p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-lg">Profile</h2>
            {!editing && (
              <button onClick={() => setEditing(true)} className="text-sm text-brand-red font-semibold">
                Edit
              </button>
            )}
          </div>
          {editing ? (
            <form onSubmit={save} className="space-y-3">
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
              <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" type="email" required={!!user.email} />
              <div className="flex gap-2">
                <button type="submit" className="btn-primary !py-2 flex-1">Save</button>
                <button type="button" onClick={() => setEditing(false)} className="btn-ghost !py-2 flex-1">Cancel</button>
              </div>
            </form>
          ) : (
            <dl className="space-y-3 text-sm">
              <div><dt className="text-white/40 text-xs">Name</dt><dd>{user.name}</dd></div>
              <div><dt className="text-white/40 text-xs">Mobile</dt><dd>{user.phone}</dd></div>
              <div><dt className="text-white/40 text-xs">Email</dt><dd>{user.email || "—"}</dd></div>
            </dl>
          )}
          {msg.text && <p className={`text-sm mt-3 ${msg.ok ? "text-emerald-400" : "text-red-400"}`}>{msg.text}</p>}
        </div>

        <div className="card p-5 sm:p-6">
          <h2 className="font-bold text-lg mb-4">Saved addresses</h2>
          {addresses.length ? (
            <ul className="space-y-3">
              {addresses.map((a) => (
                <li key={a.id} className="text-sm text-white/70 leading-relaxed flex justify-between gap-3">
                  <span>
                    {a.isDefault && <span className="badge-dark mr-2 !py-0">Default</span>}
                    {a.name} · {a.phone}
                    <br />
                    {a.address}
                    {a.landmark ? `, ${a.landmark}` : ""}, {a.city} - {a.pincode}
                  </span>
                  <button onClick={() => removeAddress(a.id)} className="text-white/40 hover:text-brand-red shrink-0" aria-label="Delete address">
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-white/50">Your address is saved automatically when you place an order.</p>
          )}
        </div>

        <form onSubmit={savePassword} className="card p-5 sm:p-6 space-y-3 md:col-span-2">
          <h2 className="font-bold text-lg">Change password</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <PasswordInput value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} placeholder="Current password" />
            <PasswordInput value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} placeholder="New password (min 6)" autoComplete="new-password" />
          </div>
          <button type="submit" disabled={!pw.current || pw.next.length < 6} className="btn-ghost !py-2 disabled:opacity-50">
            Update password
          </button>
          {pwMsg.text && <p className={`text-sm ${pwMsg.ok ? "text-emerald-400" : "text-red-400"}`}>{pwMsg.text}</p>}
        </form>
      </div>

      <button onClick={handleLogout} className="btn-ghost w-full sm:w-auto mt-8 !border-red-500/40 !text-red-400 hover:!bg-red-500/10">
        Log out
      </button>
    </div>
  );
}

export default function AccountPage() {
  return (
    <RequireAuth>
      <Account />
    </RequireAuth>
  );
}
