import { useState, useEffect } from "react";
import { adminGetOrders, adminGetRaffles } from "@/lib/api";
import { motion } from "framer-motion";

export default function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [raffles, setRaffles] = useState([]);
  const [filter, setFilter] = useState({ raffle_id: "", payment_status: "" });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => { adminGetRaffles().then((r) => setRaffles(r.data)).catch((err) => console.error("Raffles load error:", err)); }, []);

  const fetchOrders = () => {
    setLoading(true);
    adminGetOrders({ ...filter, page, limit: 25 })
      .then((r) => { setOrders(r.data.orders); setTotal(r.data.total); })
      .catch((err) => console.error("Orders error:", err)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [filter, page]); // eslint-disable-line

  const statusBadge = (s) => {
    const map = {
      paid: "bg-[#E5C158]/20 text-[#E5C158]",
      pending: "bg-yellow-500/20 text-yellow-400",
      pending_payment: "bg-orange-500/20 text-orange-400",
      expired: "bg-zinc-500/20 text-zinc-400",
      cancelled: "bg-red-500/20 text-red-400",
    };
    return <span className={`px-2 py-0.5 text-xs ${map[s] || "bg-zinc-500/20 text-zinc-400"}`}>{s}</span>;
  };

  return (
    <div>
      <h1 className="font-['Playfair_Display'] text-2xl text-white mb-6" data-testid="admin-orders-title">Órdenes</h1>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filter.raffle_id} onChange={(e) => { setFilter({ ...filter, raffle_id: e.target.value }); setPage(0); }}
          className="h-9 px-3 bg-white/5 border border-white/10 text-white text-sm focus:outline-none"
        >
          <option value="">Todos los sorteos</option>
          {raffles.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
        </select>
        <select value={filter.payment_status} onChange={(e) => { setFilter({ ...filter, payment_status: e.target.value }); setPage(0); }}
          className="h-9 px-3 bg-white/5 border border-white/10 text-white text-sm focus:outline-none"
        >
          <option value="">Todos los estados</option>
          <option value="paid">Pagado</option>
          <option value="pending">Pendiente</option>
          <option value="pending_payment">En pago</option>
          <option value="expired">Expirado</option>
        </select>
        <span className="text-xs text-zinc-500 self-center">{total} órdenes</span>
      </div>

      {loading ? <div className="flex justify-center py-8"><div className="w-8 h-8 border-2 border-[#E5C158] border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="orders-table">
            <thead>
              <tr className="border-b border-white/10 text-xs text-zinc-500 uppercase tracking-wider">
                <th className="text-left py-3 px-3">Cliente</th>
                <th className="text-left py-3 px-3">Boletos</th>
                <th className="text-left py-3 px-3">Total</th>
                <th className="text-left py-3 px-3">Estado</th>
                <th className="text-left py-3 px-3">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="py-3 px-3">
                    <p className="text-white">{o.buyer_name}</p>
                    <p className="text-xs text-zinc-500">{o.buyer_phone}</p>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap gap-1">
                      {(o.ticket_numbers || []).slice(0, 5).map((n) => (
                        <span key={n} className="px-1.5 py-0.5 bg-white/5 text-[#E5C158] text-xs font-mono">{String(n).padStart(5, "0")}</span>
                      ))}
                      {(o.ticket_numbers || []).length > 5 && <span className="text-xs text-zinc-500">+{o.ticket_numbers.length - 5}</span>}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-white">${o.total_amount?.toLocaleString()}</td>
                  <td className="py-3 px-3">{statusBadge(o.payment_status)}</td>
                  <td className="py-3 px-3 text-zinc-500 text-xs">{o.created_at?.slice(0, 16)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <p className="text-center py-8 text-zinc-500">No hay órdenes</p>}
        </div>
      )}

      {/* Pagination */}
      {total > 25 && (
        <div className="flex justify-center gap-2 mt-6">
          <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="px-3 py-1 text-xs bg-white/5 text-zinc-400 hover:text-white disabled:opacity-30">Anterior</button>
          <span className="px-3 py-1 text-xs text-zinc-500">Página {page + 1}</span>
          <button onClick={() => setPage(page + 1)} disabled={(page + 1) * 25 >= total} className="px-3 py-1 text-xs bg-white/5 text-zinc-400 hover:text-white disabled:opacity-30">Siguiente</button>
        </div>
      )}
    </div>
  );
}
