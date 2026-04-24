import { useState, useEffect } from "react";
import { adminGetParticipants } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { MagnifyingGlass } from "@phosphor-icons/react";

export default function ParticipantsAdmin() {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);

  const fetchParticipants = () => {
    setLoading(true);
    adminGetParticipants({ search, page, limit: 25 })
      .then((r) => { setParticipants(r.data.participants); setTotal(r.data.total); })
      .catch((err) => console.error("Participants error:", err)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchParticipants(); }, [search, page]); // eslint-disable-line

  return (
    <div>
      <h1 className="font-['Playfair_Display'] text-2xl text-white mb-6" data-testid="admin-participants-title">Participantes</h1>
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            placeholder="Buscar por nombre, teléfono o email"
            className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158]"
            data-testid="participants-search"
          />
        </div>
        <span className="text-xs text-zinc-500 self-center">{total} participantes</span>
      </div>

      {loading ? <div className="flex justify-center py-8"><div className="w-8 h-8 border-2 border-[#E5C158] border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="participants-table">
            <thead>
              <tr className="border-b border-white/10 text-xs text-zinc-500 uppercase tracking-wider">
                <th className="text-left py-3 px-3">Nombre</th>
                <th className="text-left py-3 px-3">WhatsApp</th>
                <th className="text-left py-3 px-3">Email</th>
                <th className="text-left py-3 px-3">Estado</th>
                <th className="text-left py-3 px-3">Compras</th>
                <th className="text-left py-3 px-3">Total gastado</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((p, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                  <td className="py-3 px-3 text-white">{p.fullname}</td>
                  <td className="py-3 px-3 text-zinc-400">{p.phone}</td>
                  <td className="py-3 px-3 text-zinc-400 text-xs">{p.email}</td>
                  <td className="py-3 px-3 text-zinc-400">{p.state}</td>
                  <td className="py-3 px-3 text-[#E5C158]">{p.orders_count}</td>
                  <td className="py-3 px-3 text-white">${p.total_spent?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {participants.length === 0 && <p className="text-center py-8 text-zinc-500">No hay participantes</p>}
        </div>
      )}
    </div>
  );
}
