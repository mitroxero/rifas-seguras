import { useState, useEffect } from "react";
import { adminGetDashboard } from "@/lib/api";
import { motion } from "framer-motion";
import { CurrencyDollar, Ticket, Clock, ShoppingCart, ChartBar } from "@phosphor-icons/react";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminGetDashboard().then((r) => setData(r.data)).catch((err) => console.error("Dashboard error:", err)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-[#E5C158] border-t-transparent rounded-full animate-spin" /></div>;
  if (!data) return <p className="text-zinc-400">Error al cargar datos</p>;

  const cards = [
    { id: "revenue", label: "Ingresos totales", value: `$${data.total_revenue?.toLocaleString()} MXN`, icon: CurrencyDollar, color: "text-[#E5C158]" },
    { id: "sold", label: "Boletos vendidos", value: data.total_sold?.toLocaleString(), icon: Ticket, color: "text-[#E5C158]" },
    { id: "available", label: "Boletos disponibles", value: data.total_available?.toLocaleString(), icon: ChartBar, color: "text-zinc-400" },
    { id: "reserved", label: "Apartados", value: data.total_reserved?.toLocaleString(), icon: Clock, color: "text-yellow-400" },
    { id: "pending", label: "Pagos pendientes", value: data.total_pending?.toLocaleString(), icon: ShoppingCart, color: "text-orange-400" },
    { id: "raffles", label: "Sorteos activos", value: data.total_raffles, icon: Ticket, color: "text-[#E5C158]" },
  ];

  return (
    <div>
      <h1 className="font-['Playfair_Display'] text-2xl text-white mb-6" data-testid="admin-dashboard-title">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4 mb-8">
        {cards.map((c) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-[#0C0C0C] border border-white/10 p-5" data-testid={`dashboard-card-${c.id}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-zinc-500 uppercase tracking-wider">{c.label}</span>
              <c.icon size={20} className={c.color} />
            </div>
            <p className={`text-2xl font-semibold ${c.color}`}>{c.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Per-raffle stats */}
      {data.raffles?.length > 0 && (
        <div>
          <h2 className="font-['Playfair_Display'] text-lg text-white mb-4">Detalle por sorteo</h2>
          <div className="space-y-3">
            {data.raffles.map((r) => (
              <div key={r.raffle_id} className="bg-[#0C0C0C] border border-white/10 p-4 flex flex-wrap items-center gap-4 justify-between">
                <div>
                  <p className="text-white font-semibold">{r.title}</p>
                  <p className="text-xs text-zinc-500">Vendidos: {r.sold} | Apartados: {r.reserved} | Disponibles: {r.available}</p>
                </div>
                <div className="text-right">
                  <p className="text-[#E5C158] font-semibold">${r.revenue?.toLocaleString()} MXN</p>
                  <p className="text-xs text-zinc-500">{r.pending_orders} órdenes pendientes</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
