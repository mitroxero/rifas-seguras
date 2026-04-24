import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getRaffleBySlug } from "@/lib/api";
import { motion } from "framer-motion";
import { Ticket, CalendarBlank, Trophy, Users } from "@phosphor-icons/react";

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };

export default function RafflePage() {
  const { slug } = useParams();
  const [raffle, setRaffle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRaffleBySlug(slug)
      .then((r) => setRaffle(r.data))
      .catch((err) => console.error("Error loading raffle:", err))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#E5C158] border-t-transparent rounded-full animate-spin" /></div>;
  if (!raffle) return <div className="min-h-screen flex items-center justify-center text-zinc-400">Sorteo no encontrado</div>;

  const pct = raffle.total_tickets > 0 ? ((raffle.tickets_sold || 0) / raffle.total_tickets * 100).toFixed(1) : 0;

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[60vh] flex items-end overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={raffle.prize_image || "https://images.pexels.com/photos/31298995/pexels-photo-31298995.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"}
            alt={raffle.title} className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.8 }}>
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#E5C158] mb-3">Sorteo Activo</p>
            <h1 className="font-['Playfair_Display'] text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-none text-white" data-testid="raffle-title">
              {raffle.prize || raffle.title}
            </h1>
            <p className="mt-4 text-base md:text-lg text-zinc-300">
              Participa desde <span className="text-[#E5C158] font-semibold">${raffle.ticket_price} MXN</span> por boleto
            </p>
          </motion.div>
        </div>
      </section>

      {/* Info + CTA */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            {/* Details */}
            <div className="md:col-span-7">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.5 }}>
                <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl text-white mb-6">Detalles del Sorteo</h2>
                <p className="text-zinc-300 mb-8 leading-relaxed">{raffle.description}</p>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: "prize", icon: Trophy, label: "Premio", value: raffle.prize || raffle.title },
                    { id: "price", icon: Ticket, label: "Precio", value: `$${raffle.ticket_price} MXN` },
                    { id: "date", icon: CalendarBlank, label: "Fecha del sorteo", value: raffle.draw_date || "Por definir" },
                    { id: "total", icon: Users, label: "Total de boletos", value: raffle.total_tickets?.toLocaleString() },
                  ].map((item) => (
                    <div key={item.id} className="bg-white/5 border border-white/10 p-5" data-testid={`raffle-detail-${item.id}`}>
                      <item.icon size={24} weight="duotone" className="text-[#E5C158] mb-2" />
                      <p className="text-xs text-zinc-500 uppercase tracking-wider">{item.label}</p>
                      <p className="text-white font-semibold mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>

                {raffle.permit_number && (
                  <p className="mt-6 text-sm text-zinc-500 border-t border-white/10 pt-4">
                    Permiso SEGOB: {raffle.permit_number}
                  </p>
                )}
                {raffle.draw_method && (
                  <p className="text-sm text-zinc-500">Método: {raffle.draw_method}</p>
                )}
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="md:col-span-5">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-[#0C0C0C] border border-white/10 p-8 sticky top-24"
              >
                <h3 className="font-['Playfair_Display'] text-xl text-white mb-6">Disponibilidad</h3>

                {/* Progress bar */}
                <div className="mb-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-zinc-400">Vendidos</span>
                    <span className="text-[#E5C158]">{pct}%</span>
                  </div>
                  <div className="h-2 bg-white/10 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#E5C158] to-[#B8860B] transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="space-y-3 mb-8">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Disponibles</span>
                    <span className="text-white font-semibold" data-testid="tickets-available">{raffle.tickets_available?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Vendidos</span>
                    <span className="text-white font-semibold" data-testid="tickets-sold">{raffle.tickets_sold?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Apartados</span>
                    <span className="text-white font-semibold">{raffle.tickets_reserved?.toLocaleString()}</span>
                  </div>
                </div>

                <p className="text-zinc-400 text-sm mb-6">
                  Tu próximo gran premio puede empezar con un solo número. Selecciona tus boletos, paga de forma segura y consulta tu participación cuando quieras.
                </p>

                <Link
                  to={`/sorteo/${slug}/boletos`}
                  data-testid="select-tickets-btn"
                  className="block w-full text-center px-8 py-4 bg-[#E5C158] text-black font-semibold hover:bg-[#FBE698] transition-colors text-base"
                >
                  Seleccionar boletos
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
