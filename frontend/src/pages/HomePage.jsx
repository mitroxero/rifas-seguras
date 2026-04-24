import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getRaffles } from "@/lib/api";
import { motion } from "framer-motion";
import { Ticket, ShieldCheck, CreditCard, Eye } from "@phosphor-icons/react";

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };

export default function HomePage() {
  const [raffles, setRaffles] = useState([]);

  useEffect(() => {
    getRaffles().then((r) => setRaffles(r.data)).catch((err) => console.error("Error loading raffles:", err));
  }, []);

  const activeRaffle = raffles[0];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/15693274/pexels-photo-15693274.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            alt="Dubai skyline"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/70 to-[#050505]" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.8 }}>
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#E5C158] mb-6" data-testid="hero-overline">
              Sorteos Premium
            </p>
            <h1 className="font-['Playfair_Display'] text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-none text-white max-w-3xl" data-testid="hero-title">
              Elige tus números y participa por grandes premios
            </h1>
            <p className="mt-6 text-base md:text-lg leading-relaxed text-zinc-300 max-w-2xl">
              Compra tus boletos en línea de forma segura. Cada número pagado queda registrado a tu nombre y bloqueado automáticamente para evitar duplicidades.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              {activeRaffle ? (
                <Link
                  to={`/sorteo/${activeRaffle.slug}`}
                  data-testid="hero-participate-btn"
                  className="inline-flex items-center px-8 py-4 bg-[#E5C158] text-black font-semibold hover:bg-[#FBE698] transition-colors text-base"
                >
                  Participar ahora
                </Link>
              ) : (
                <span className="inline-flex items-center px-8 py-4 bg-[#E5C158]/50 text-black/50 font-semibold text-base cursor-not-allowed">
                  Próximamente
                </span>
              )}
              <Link
                to="/verificar"
                data-testid="hero-verify-btn"
                className="inline-flex items-center px-8 py-4 border border-white/20 text-white hover:border-white hover:bg-white/5 transition-colors text-base"
              >
                Verificar mis boletos
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Blocks */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {[
              { id: "secure-payment", icon: CreditCard, title: "Pago seguro", desc: "Aceptamos pagos en línea mediante pasarela segura." },
              { id: "unique-tickets", icon: Ticket, title: "Boletos únicos", desc: "Cada número solo puede ser comprado una vez." },
              { id: "auto-confirm", icon: ShieldCheck, title: "Confirmación automática", desc: "Al acreditarse tu pago, tus boletos quedan registrados a tu nombre." },
              { id: "transparent", icon: Eye, title: "Sorteos transparentes", desc: "Publicamos ganadores, fechas, reglas y evidencia del sorteo." },
            ].map((item) => (
              <motion.div
                key={item.id} variants={fadeUp} transition={{ duration: 0.5 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 hover:border-[#E5C158]/30 transition-colors group"
                data-testid={`trust-block-${item.id}`}
              >
                <item.icon size={36} weight="duotone" className="text-[#E5C158] mb-4" />
                <h3 className="font-['Playfair_Display'] text-xl font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Active Raffle Preview */}
      {activeRaffle && (
        <section className="py-24 md:py-32 bg-[#0C0C0C]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.6 }}>
              <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#E5C158] mb-4">Sorteo Activo</p>
              <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-8">
                {activeRaffle.prize || activeRaffle.title}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                <div className="md:col-span-7">
                  <img
                    src={activeRaffle.prize_image || "https://images.pexels.com/photos/31298995/pexels-photo-31298995.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"}
                    alt={activeRaffle.title}
                    className="w-full h-[400px] object-cover"
                  />
                </div>
                <div className="md:col-span-5 flex flex-col justify-center">
                  <p className="text-zinc-300 mb-6 text-base leading-relaxed">{activeRaffle.description}</p>
                  <div className="space-y-4 mb-8">
                    <div className="flex justify-between border-b border-white/10 pb-3">
                      <span className="text-zinc-400">Precio por boleto</span>
                      <span className="text-[#E5C158] font-semibold">${activeRaffle.ticket_price} MXN</span>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-3">
                      <span className="text-zinc-400">Total de boletos</span>
                      <span className="text-white font-semibold">{activeRaffle.total_tickets?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-3">
                      <span className="text-zinc-400">Disponibles</span>
                      <span className="text-white font-semibold">{activeRaffle.tickets_available?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-3">
                      <span className="text-zinc-400">Fecha del sorteo</span>
                      <span className="text-white font-semibold">{activeRaffle.draw_date || "Por definir"}</span>
                    </div>
                  </div>
                  <Link
                    to={`/sorteo/${activeRaffle.slug}`}
                    data-testid="raffle-preview-cta"
                    className="inline-flex items-center justify-center px-8 py-4 bg-[#E5C158] text-black font-semibold hover:bg-[#FBE698] transition-colors text-base"
                  >
                    Seleccionar boletos
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Transparency */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.6 }}>
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#E5C158] mb-4">Transparencia</p>
            <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-6">
              Sorteos claros, boletos únicos y resultados verificables
            </h2>
            <p className="text-zinc-400 max-w-2xl mx-auto text-base leading-relaxed">
              Cada boleto tiene un número único. Los boletos pagados se bloquean automáticamente y los resultados se publican en nuestros canales oficiales.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
