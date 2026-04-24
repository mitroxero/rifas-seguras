import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTicketSelector } from "@/hooks/useTicketSelector";
import { TicketGrid, TicketLegend, SelectionSummary } from "@/components/TicketComponents";
import { motion } from "framer-motion";
import { MagnifyingGlass, Shuffle, X, ArrowRight } from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function NumberSelectorPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    raffle, tickets, selected, loading, hasMore, total, error,
    loadMore, toggleTicket, selectRandom, clearSelection,
  } = useTicketSelector(slug);

  const [search, setSearch] = useState("");
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);

  const filteredTickets = useMemo(() => {
    let list = tickets;
    if (search) {
      list = list.filter((t) => t.number.toString().includes(search));
    }
    if (showOnlyAvailable) {
      list = list.filter((t) => t.status === "available" || selected.includes(t.number));
    }
    return list;
  }, [tickets, search, showOnlyAvailable, selected]);

  const padLength = raffle
    ? (raffle.total_tickets >= 10000 ? 5 : raffle.total_tickets >= 1000 ? 4 : 3)
    : 5;

  const goToCheckout = () => {
    if (selected.length === 0 || !raffle) return;
    navigate("/checkout/datos", {
      state: {
        raffleId: raffle.id, raffleSlug: slug,
        ticketNumbers: selected, ticketPrice: raffle.ticket_price,
        total, raffleName: raffle.title,
      },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#E5C158] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!raffle || error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-zinc-400">
        {error || "Sorteo no encontrado"}
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#E5C158] mb-2">Selecciona tus números</p>
          <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-2" data-testid="selector-title">
            Elige tus boletos
          </h1>
          <p className="text-zinc-400 text-sm mb-8">
            Selecciona uno o varios boletos disponibles. Los números elegidos se apartarán temporalmente mientras completas tu pago.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main grid */}
          <div className="lg:col-span-8">
            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
              <div className="relative flex-1 min-w-[200px]">
                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <Input
                  placeholder="Buscar número..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158]"
                  data-testid="search-ticket-input"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => setShowOnlyAvailable(!showOnlyAvailable)}
                className={`border-white/20 text-white hover:bg-white/5 ${showOnlyAvailable ? "border-[#E5C158] text-[#E5C158]" : ""}`}
                data-testid="filter-available-btn"
              >
                Solo disponibles
              </Button>
              <Button variant="outline" onClick={() => selectRandom(5)} className="border-white/20 text-white hover:bg-white/5" data-testid="random-5-btn">
                <Shuffle size={16} className="mr-1" /> 5 al azar
              </Button>
              <Button variant="outline" onClick={() => selectRandom(10)} className="border-white/20 text-white hover:bg-white/5" data-testid="random-10-btn">
                <Shuffle size={16} className="mr-1" /> 10 al azar
              </Button>
              {selected.length > 0 && (
                <Button variant="outline" onClick={clearSelection} className="border-white/20 text-red-400 hover:bg-red-500/10" data-testid="clear-selection-btn">
                  <X size={16} className="mr-1" /> Limpiar
                </Button>
              )}
            </div>

            <TicketLegend />
            <TicketGrid tickets={filteredTickets} selected={selected} padLength={padLength} onToggle={toggleTicket} />

            {hasMore && (
              <div className="mt-6 text-center">
                <Button onClick={loadMore} variant="outline" className="border-white/20 text-white hover:bg-white/5" data-testid="load-more-btn">
                  Cargar más números
                </Button>
              </div>
            )}
          </div>

          {/* Sidebar - Desktop */}
          <div className="lg:col-span-4 hidden lg:block">
            <SelectionSummary raffle={raffle} selected={selected} total={total} onCheckout={goToCheckout} />
          </div>
        </div>
      </div>

      {/* Mobile sticky bar */}
      {selected.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#0C0C0C]/95 backdrop-blur-xl border-t border-white/10 p-4 lg:hidden z-50">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-400">{selected.length} boleto(s)</p>
              <p className="text-lg font-semibold text-[#E5C158]">${total.toLocaleString()} MXN</p>
            </div>
            <Button onClick={goToCheckout} className="bg-[#E5C158] text-black hover:bg-[#FBE698] font-semibold px-6 py-3" data-testid="mobile-checkout-btn">
              Continuar <ArrowRight size={18} className="ml-2" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
