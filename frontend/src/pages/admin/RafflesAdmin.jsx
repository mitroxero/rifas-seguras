import { useState, useEffect } from "react";
import { adminGetRaffles, adminCreateRaffle, adminUpdateRaffle, adminDeleteRaffle } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, PencilSimple, Trash, Eye } from "@phosphor-icons/react";

const emptyRaffle = {
  title: "", slug: "", description: "", prize: "", prize_image: "",
  ticket_price: 100, total_tickets: 1000, start_number: 0, draw_date: "",
  status: "active", permit_number: "", draw_method: "", terms: ""
};

export default function RafflesAdmin() {
  const [raffles, setRaffles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyRaffle);
  const [saving, setSaving] = useState(false);

  const fetchRaffles = () => {
    adminGetRaffles().then((r) => setRaffles(r.data)).catch((err) => console.error("Error loading raffles:", err)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchRaffles(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyRaffle); setDialogOpen(true); };
  const openEdit = (r) => { setEditing(r.id); setForm(r); setDialogOpen(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) {
        await adminUpdateRaffle(editing, form);
      } else {
        await adminCreateRaffle(form);
      }
      setDialogOpen(false);
      fetchRaffles();
    } catch (err) {
      alert(err.response?.data?.detail || "Error al guardar");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este sorteo?")) return;
    try { await adminDeleteRaffle(id); fetchRaffles(); } catch (err) { console.error("Delete error:", err); }
  };

  const statusBadge = (s) => {
    const colors = { active: "bg-[#E5C158]/20 text-[#E5C158]", paused: "bg-yellow-500/20 text-yellow-400", finished: "bg-zinc-500/20 text-zinc-400" };
    return <span className={`px-2 py-0.5 text-xs ${colors[s] || colors.active}`}>{s}</span>;
  };

  const inputCls = "bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158]";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-['Playfair_Display'] text-2xl text-white" data-testid="admin-raffles-title">Sorteos</h1>
        <Button onClick={openCreate} className="bg-[#E5C158] text-black hover:bg-[#FBE698] font-semibold" data-testid="create-raffle-btn">
          <Plus size={18} className="mr-1" /> Nuevo Sorteo
        </Button>
      </div>

      {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-[#E5C158] border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="space-y-3" data-testid="raffles-list">
          {raffles.length === 0 ? (
            <div className="text-center py-12 bg-[#0C0C0C] border border-white/10 text-zinc-400">
              No hay sorteos creados. Crea tu primer sorteo.
            </div>
          ) : raffles.map((r) => (
            <div key={r.id} className="bg-[#0C0C0C] border border-white/10 p-4 flex flex-wrap items-center gap-4 justify-between">
              <div className="flex-1 min-w-[200px]">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-white font-semibold">{r.title}</p>
                  {statusBadge(r.status)}
                </div>
                <p className="text-xs text-zinc-500">${r.ticket_price} MXN | {r.total_tickets?.toLocaleString()} boletos | Vendidos: {r.tickets_sold || 0}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => openEdit(r)} className="border-white/20 text-zinc-300 hover:text-white" data-testid={`edit-raffle-${r.id}`}>
                  <PencilSimple size={14} />
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDelete(r.id)} className="border-white/20 text-red-400 hover:text-red-300" data-testid={`delete-raffle-${r.id}`}>
                  <Trash size={14} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-[#0C0C0C] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-['Playfair_Display'] text-xl">{editing ? "Editar Sorteo" : "Nuevo Sorteo"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-zinc-400 text-xs">Título *</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} data-testid="raffle-form-title" />
              </div>
              <div>
                <Label className="text-zinc-400 text-xs">Slug (URL) *</Label>
                <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputCls} disabled={!!editing} data-testid="raffle-form-slug" />
              </div>
            </div>
            <div>
              <Label className="text-zinc-400 text-xs">Premio</Label>
              <Input value={form.prize} onChange={(e) => setForm({ ...form, prize: e.target.value })} className={inputCls} />
            </div>
            <div>
              <Label className="text-zinc-400 text-xs">Imagen del premio (URL)</Label>
              <Input value={form.prize_image} onChange={(e) => setForm({ ...form, prize_image: e.target.value })} className={inputCls} />
            </div>
            <div>
              <Label className="text-zinc-400 text-xs">Descripción</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} rows={3} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-zinc-400 text-xs">Precio por boleto</Label>
                <Input type="number" value={form.ticket_price} onChange={(e) => setForm({ ...form, ticket_price: parseFloat(e.target.value) || 0 })} className={inputCls} />
              </div>
              <div>
                <Label className="text-zinc-400 text-xs">Total de boletos</Label>
                <Input type="number" value={form.total_tickets} onChange={(e) => setForm({ ...form, total_tickets: parseInt(e.target.value) || 0 })} className={inputCls} />
              </div>
              <div>
                <Label className="text-zinc-400 text-xs">Número inicial</Label>
                <Input type="number" value={form.start_number} onChange={(e) => setForm({ ...form, start_number: parseInt(e.target.value) || 0 })} className={inputCls} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-zinc-400 text-xs">Fecha del sorteo</Label>
                <Input value={form.draw_date} onChange={(e) => setForm({ ...form, draw_date: e.target.value })} placeholder="Ej: 15 de Marzo 2026" className={inputCls} />
              </div>
              <div>
                <Label className="text-zinc-400 text-xs">Estado</Label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full h-10 px-3 bg-white/5 border border-white/10 text-white text-sm focus:ring-[#E5C158] focus:outline-none"
                >
                  <option value="active">Activo</option>
                  <option value="paused">Pausado</option>
                  <option value="finished">Finalizado</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-zinc-400 text-xs">Permiso SEGOB</Label>
                <Input value={form.permit_number} onChange={(e) => setForm({ ...form, permit_number: e.target.value })} className={inputCls} />
              </div>
              <div>
                <Label className="text-zinc-400 text-xs">Método del sorteo</Label>
                <Input value={form.draw_method} onChange={(e) => setForm({ ...form, draw_method: e.target.value })} className={inputCls} />
              </div>
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full bg-[#E5C158] text-black hover:bg-[#FBE698] font-semibold" data-testid="save-raffle-btn">
              {saving ? "Guardando..." : editing ? "Actualizar" : "Crear Sorteo"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
