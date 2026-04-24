import { useState, useEffect } from "react";
import { adminGetWinners, adminCreateWinner, adminGetRaffles } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Trophy } from "@phosphor-icons/react";

export default function WinnersAdmin() {
  const [winners, setWinners] = useState([]);
  const [raffles, setRaffles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ raffle_id: "", ticket_number: "", evidence_url: "" });

  useEffect(() => {
    Promise.all([adminGetWinners(), adminGetRaffles()])
      .then(([w, r]) => { setWinners(w.data); setRaffles(r.data); })
      .catch((err) => console.error("Winners load error:", err)).finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    try {
      await adminCreateWinner({ ...form, ticket_number: parseInt(form.ticket_number) });
      setDialogOpen(false);
      const w = await adminGetWinners();
      setWinners(w.data);
    } catch (err) { alert(err.response?.data?.detail || "Error"); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-['Playfair_Display'] text-2xl text-white" data-testid="admin-winners-title">Ganadores</h1>
        <Button onClick={() => setDialogOpen(true)} className="bg-[#E5C158] text-black hover:bg-[#FBE698] font-semibold" data-testid="register-winner-btn">
          <Plus size={18} className="mr-1" /> Registrar Ganador
        </Button>
      </div>

      {loading ? <div className="flex justify-center py-8"><div className="w-8 h-8 border-2 border-[#E5C158] border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="space-y-3" data-testid="admin-winners-list">
          {winners.length === 0 ? (
            <div className="text-center py-12 bg-[#0C0C0C] border border-white/10 text-zinc-400">No hay ganadores registrados</div>
          ) : winners.map((w) => (
            <div key={w.id} className="bg-[#0C0C0C] border border-white/10 p-4 flex flex-wrap items-center gap-4 justify-between">
              <div className="flex items-center gap-3">
                <Trophy size={24} className="text-[#E5C158]" />
                <div>
                  <p className="text-white font-semibold">{w.winner_name}</p>
                  <p className="text-xs text-zinc-500">Boleto: {String(w.ticket_number).padStart(5, "0")} | {w.winner_state}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-zinc-500">{w.created_at?.slice(0, 10)}</p>
                {w.evidence_url && (
                  <a href={w.evidence_url} target="_blank" rel="noopener noreferrer" className="text-[#E5C158] text-xs hover:underline">Ver evidencia</a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-[#0C0C0C] border-white/10 text-white">
          <DialogHeader><DialogTitle className="font-['Playfair_Display']">Registrar Ganador</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label className="text-zinc-400 text-xs">Sorteo</Label>
              <select value={form.raffle_id} onChange={(e) => setForm({ ...form, raffle_id: e.target.value })}
                className="w-full h-10 px-3 bg-white/5 border border-white/10 text-white text-sm"
              >
                <option value="">Seleccionar sorteo</option>
                {raffles.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-zinc-400 text-xs">Número de boleto ganador</Label>
              <Input value={form.ticket_number} onChange={(e) => setForm({ ...form, ticket_number: e.target.value })}
                type="number" className="bg-white/5 border-white/10 text-white focus-visible:ring-[#E5C158]" />
            </div>
            <div>
              <Label className="text-zinc-400 text-xs">URL de evidencia (video, foto)</Label>
              <Input value={form.evidence_url} onChange={(e) => setForm({ ...form, evidence_url: e.target.value })}
                className="bg-white/5 border-white/10 text-white focus-visible:ring-[#E5C158]" />
            </div>
            <Button onClick={handleCreate} className="w-full bg-[#E5C158] text-black hover:bg-[#FBE698] font-semibold" data-testid="save-winner-btn">
              Registrar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
