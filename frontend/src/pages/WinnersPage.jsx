import { useState, useEffect } from "react";
import { getWinners } from "@/lib/api";
import { motion } from "framer-motion";
import { Trophy, CalendarBlank, MapPin, VideoCamera } from "@phosphor-icons/react";

export default function WinnersPage() {
  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getWinners().then((r) => setWinners(r.data)).catch((err) => console.error("Error loading winners:", err)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen py-16 md:py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <Trophy size={48} weight="duotone" className="text-[#E5C158] mx-auto mb-4" />
          <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-4" data-testid="winners-title">
            Ganadores anteriores
          </h1>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Consulta los resultados de nuestros sorteos anteriores y conoce a los participantes ganadores.
          </p>
        </motion.div>

        {loading ? (
          <div className="text-center"><div className="w-8 h-8 border-2 border-[#E5C158] border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : winners.length === 0 ? (
          <div className="text-center py-16 bg-[#0C0C0C] border border-white/10">
            <p className="text-zinc-400">Aún no hay ganadores registrados.</p>
            <p className="text-zinc-500 text-sm mt-2">Los resultados se publicarán aquí una vez realizados los sorteos.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="winners-grid">
            {winners.map((w, i) => (
              <motion.div key={w.id || i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="bg-[#0C0C0C] border border-white/10 p-6 hover:border-[#E5C158]/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#E5C158]">Sorteo</p>
                    <p className="text-white font-semibold">{w.raffle_title || "Sorteo"}</p>
                  </div>
                  <Trophy size={24} weight="duotone" className="text-[#E5C158]" />
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Trophy size={14} /> Premio: <span className="text-white">{w.prize || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-400">
                    Ganador: <span className="text-white font-semibold">{w.winner_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-400">
                    Boleto: <span className="text-[#E5C158] font-mono">{String(w.ticket_number).padStart(5, "0")}</span>
                  </div>
                  {w.winner_state && (
                    <div className="flex items-center gap-2 text-zinc-400">
                      <MapPin size={14} /> <span className="text-white">{w.winner_state}</span>
                    </div>
                  )}
                </div>
                {w.evidence_url && (
                  <a href={w.evidence_url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-4 text-[#E5C158] text-sm hover:text-[#FBE698] transition-colors"
                  >
                    <VideoCamera size={16} /> Ver evidencia
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-16 text-center">
          <p className="text-zinc-500 text-sm">
            La transparencia es parte central de nuestra plataforma. Publicamos resultados, evidencia del sorteo y entrega de premios.
          </p>
        </div>
      </div>
    </div>
  );
}
