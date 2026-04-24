import { useState } from "react";
import { verifyTickets } from "@/lib/api";
import { motion } from "framer-motion";
import { MagnifyingGlass, Ticket, CheckCircle, Clock, Warning } from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function VerifierPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await verifyTickets(query.trim());
      setResults(res.data.results);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status) => {
    if (status === "paid") return (
      <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#E5C158]/20 text-[#E5C158] text-xs font-semibold">
        <CheckCircle size={14} /> Pagado
      </span>
    );
    if (status === "pending" || status === "pending_payment" || status === "reserved") return (
      <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-semibold">
        <Clock size={14} /> Pendiente
      </span>
    );
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-500/20 text-red-400 text-xs font-semibold">
        <Warning size={14} /> {status}
      </span>
    );
  };

  return (
    <div className="min-h-screen py-16 md:py-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-center mb-12">
          <Ticket size={48} weight="duotone" className="text-[#E5C158] mx-auto mb-4" />
          <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-4" data-testid="verifier-title">
            Verifica tus boletos
          </h1>
          <p className="text-zinc-400">
            Consulta tus boletos registrados ingresando tu número de boleto o tu WhatsApp a 10 dígitos.
          </p>
        </motion.div>

        <form onSubmit={handleSearch} className="flex gap-3 mb-12">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Número de boleto o WhatsApp"
            className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158] py-3"
            data-testid="verify-input"
          />
          <Button
            type="submit"
            disabled={loading}
            className="bg-[#E5C158] text-black hover:bg-[#FBE698] font-semibold px-8"
            data-testid="verify-search-btn"
          >
            {loading ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <MagnifyingGlass size={20} />}
          </Button>
        </form>

        {/* Results */}
        {searched && results !== null && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            {results.length === 0 ? (
              <div className="text-center py-12 bg-[#0C0C0C] border border-white/10" data-testid="no-results">
                <Warning size={40} className="text-zinc-500 mx-auto mb-3" />
                <p className="text-zinc-400">No encontramos boletos con esa información.</p>
                <p className="text-zinc-500 text-sm mt-2">Revisa los datos o contáctanos por WhatsApp.</p>
              </div>
            ) : (
              <div className="space-y-4" data-testid="verify-results">
                {results.map((r, i) => (
                  <div key={i} className="bg-[#0C0C0C] border border-white/10 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-white font-semibold text-lg">{r.name}</p>
                        <p className="text-zinc-400 text-sm">{r.state}</p>
                        {r.raffle_name && <p className="text-zinc-500 text-xs mt-1">{r.raffle_name}</p>}
                      </div>
                      {statusBadge(r.status)}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(r.tickets || []).map((n) => (
                        <span key={n} className="px-2 py-1 bg-white/5 text-[#E5C158] text-xs font-mono border border-white/10">
                          {String(n).padStart(5, "0")}
                        </span>
                      ))}
                    </div>
                    <p className="mt-4 text-xs text-zinc-500">
                      {r.status === "paid"
                        ? "Tu boleto está registrado y confirmado correctamente."
                        : "Tu boleto fue seleccionado, pero el pago aún no ha sido confirmado."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
