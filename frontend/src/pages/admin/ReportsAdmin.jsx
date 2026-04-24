import { useState, useEffect } from "react";
import { adminGetRaffles, adminExportExcel } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileXls, Download } from "@phosphor-icons/react";

export default function ReportsAdmin() {
  const [raffles, setRaffles] = useState([]);
  const [selectedRaffle, setSelectedRaffle] = useState("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => { adminGetRaffles().then((r) => setRaffles(r.data)).catch((err) => console.error("Raffles error:", err)); }, []);

  const handleExport = async () => {
    setLoading(true);
    try {
      const raffleId = selectedRaffle === "all" ? "" : selectedRaffle;
      const res = await adminExportExcel(raffleId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "reporte_ventas.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Export error:", err);
      alert("Error al exportar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-['Playfair_Display'] text-2xl text-white mb-6" data-testid="admin-reports-title">Reportes</h1>
      <div className="bg-[#0C0C0C] border border-white/10 p-8 max-w-md">
        <FileXls size={48} className="text-[#E5C158] mb-4" />
        <h2 className="font-['Playfair_Display'] text-lg text-white mb-2">Exportar a Excel</h2>
        <p className="text-zinc-400 text-sm mb-6">Descarga un reporte con todas las órdenes pagadas, incluyendo nombre, boletos, montos y fechas.</p>
        <div className="space-y-4">
          <Select value={selectedRaffle} onValueChange={setSelectedRaffle}>
            <SelectTrigger className="w-full bg-white/5 border-white/10 text-white focus:ring-[#E5C158]" data-testid="reports-raffle-select">
              <SelectValue placeholder="Todos los sorteos" />
            </SelectTrigger>
            <SelectContent className="bg-[#141414] border-white/10">
              <SelectItem value="all" className="text-white focus:bg-white/10 focus:text-[#E5C158]">Todos los sorteos</SelectItem>
              {raffles.map((r) => (
                <SelectItem key={r.id} value={r.id} className="text-white focus:bg-white/10 focus:text-[#E5C158]">{r.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleExport} disabled={loading} className="w-full bg-[#E5C158] text-black hover:bg-[#FBE698] font-semibold" data-testid="export-excel-btn">
            {loading ? "Exportando..." : <><Download size={18} className="mr-2" /> Descargar Excel</>}
          </Button>
        </div>
      </div>
    </div>
  );
}
