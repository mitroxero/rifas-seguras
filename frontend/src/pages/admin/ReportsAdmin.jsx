import { useState, useEffect } from "react";
import { adminGetRaffles, adminExportExcel } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { FileXls, Download } from "@phosphor-icons/react";

export default function ReportsAdmin() {
  const [raffles, setRaffles] = useState([]);
  const [selectedRaffle, setSelectedRaffle] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { adminGetRaffles().then((r) => setRaffles(r.data)).catch((err) => console.error("Raffles error:", err)); }, []);

  const handleExport = async () => {
    setLoading(true);
    try {
      const res = await adminExportExcel(selectedRaffle);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "reporte_ventas.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch { alert("Error al exportar"); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <h1 className="font-['Playfair_Display'] text-2xl text-white mb-6" data-testid="admin-reports-title">Reportes</h1>
      <div className="bg-[#0C0C0C] border border-white/10 p-8 max-w-md">
        <FileXls size={48} className="text-[#E5C158] mb-4" />
        <h2 className="font-['Playfair_Display'] text-lg text-white mb-2">Exportar a Excel</h2>
        <p className="text-zinc-400 text-sm mb-6">Descarga un reporte con todas las órdenes pagadas, incluyendo nombre, boletos, montos y fechas.</p>
        <div className="space-y-4">
          <select value={selectedRaffle} onChange={(e) => setSelectedRaffle(e.target.value)}
            className="w-full h-10 px-3 bg-white/5 border border-white/10 text-white text-sm"
          >
            <option value="">Todos los sorteos</option>
            {raffles.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
          </select>
          <Button onClick={handleExport} disabled={loading} className="w-full bg-[#E5C158] text-black hover:bg-[#FBE698] font-semibold" data-testid="export-excel-btn">
            {loading ? "Exportando..." : <><Download size={18} className="mr-2" /> Descargar Excel</>}
          </Button>
        </div>
      </div>
    </div>
  );
}
