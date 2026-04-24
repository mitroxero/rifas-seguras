import { memo } from "react";

const statusStyles = {
  selected: "bg-gradient-to-br from-[#E5C158] to-[#B8860B] border-transparent text-black font-bold shadow-[0_0_20px_rgba(229,193,88,0.3)] scale-105 z-10 cursor-pointer",
  available: "bg-white/5 border-white/10 hover:border-[#E5C158]/50 hover:bg-white/10 cursor-pointer text-white",
  reserved: "bg-[#1A1A1A] border-[#333] text-white/30 cursor-not-allowed",
  sold: "bg-black border-white/5 text-white/20 line-through cursor-not-allowed",
};

function getStatusClass(status, isSelected) {
  if (isSelected) return statusStyles.selected;
  if (status === "available") return statusStyles.available;
  if (status === "reserved" || status === "pending_payment") return statusStyles.reserved;
  return statusStyles.sold;
}

function TicketButton({ number, status, isSelected, padLength, onToggle }) {
  const isClickable = status === "available" || isSelected;
  return (
    <button
      disabled={!isClickable}
      onClick={isClickable ? () => onToggle(number) : undefined}
      className={`aspect-square flex items-center justify-center border text-xs sm:text-sm font-mono transition-all duration-200 ${getStatusClass(status, isSelected)}`}
      data-testid={`ticket-${number}`}
    >
      {String(number).padStart(padLength, "0")}
    </button>
  );
}

export const TicketGrid = memo(function TicketGrid({ tickets, selected, padLength, onToggle }) {
  return (
    <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2 sm:gap-3" data-testid="ticket-grid">
      {tickets.map((t) => (
        <TicketButton
          key={`t-${t.number}`}
          number={t.number}
          status={t.status}
          isSelected={selected.includes(t.number)}
          padLength={padLength}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
});

export function TicketLegend() {
  const items = [
    { label: "Disponible", cls: "bg-white/5 border-white/10" },
    { label: "Seleccionado", cls: "bg-gradient-to-br from-[#E5C158] to-[#B8860B] text-black" },
    { label: "Apartado", cls: "bg-[#1A1A1A] border-[#333]" },
    { label: "Vendido", cls: "bg-black border-white/5 text-white/20" },
  ];
  return (
    <div className="flex flex-wrap gap-4 mb-6 text-xs">
      {items.map((s) => (
        <div key={s.label} className="flex items-center gap-2">
          <div className={`w-6 h-6 border ${s.cls}`} />
          <span className="text-zinc-400">{s.label}</span>
        </div>
      ))}
    </div>
  );
}

export function SelectionSummary({ raffle, selected, total, onCheckout }) {
  const padLength = raffle.total_tickets >= 10000 ? 5 : raffle.total_tickets >= 1000 ? 4 : 3;
  return (
    <div className="bg-[#0C0C0C] border border-white/10 p-6 sticky top-24">
      <h3 className="font-['Playfair_Display'] text-xl text-white mb-4">Resumen</h3>
      <p className="text-sm text-zinc-400 mb-4">{raffle.title}</p>
      {selected.length > 0 ? (
        <>
          <div className="flex flex-wrap gap-2 mb-4 max-h-40 overflow-y-auto">
            {selected.map((n) => (
              <span key={`sel-${n}`} className="px-2 py-1 bg-[#E5C158]/20 text-[#E5C158] text-xs font-mono border border-[#E5C158]/30">
                {String(n).padStart(padLength, "0")}
              </span>
            ))}
          </div>
          <div className="border-t border-white/10 pt-4 mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-zinc-400">{selected.length} boleto(s) x ${raffle.ticket_price}</span>
            </div>
            <div className="flex justify-between text-lg font-semibold">
              <span className="text-white">Total</span>
              <span className="text-[#E5C158]" data-testid="total-price">${total.toLocaleString()} MXN</span>
            </div>
          </div>
          <p className="text-xs text-zinc-500 mb-4">
            Tus números se apartarán durante 15 minutos. Si no completas el pago, volverán a estar disponibles.
          </p>
          <button
            onClick={onCheckout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#E5C158] text-black font-semibold hover:bg-[#FBE698] transition-colors"
            data-testid="continue-checkout-btn"
          >
            Continuar al pago
          </button>
        </>
      ) : (
        <p className="text-zinc-500 text-sm">Selecciona al menos un boleto para continuar.</p>
      )}
    </div>
  );
}
