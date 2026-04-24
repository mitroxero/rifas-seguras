import { useState } from "react";
import { adminLogin } from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ShieldCheck } from "@phosphor-icons/react";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await adminLogin({ email, password });
      sessionStorage.setItem("admin_token", res.data.token);
      sessionStorage.setItem("admin_name", res.data.name);
      navigate("/admin");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Error de autenticación");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <ShieldCheck size={48} weight="duotone" className="text-[#E5C158] mx-auto mb-4" />
          <h1 className="font-['Playfair_Display'] text-2xl text-white">Panel Administrativo</h1>
          <p className="text-zinc-500 text-sm mt-2">Ingresa tus credenciales</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-[#0C0C0C] border border-white/10 p-8 space-y-5">
          <div>
            <Label className="text-zinc-300 mb-2 block">Email</Label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="admin@sorteos.com"
              className="bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158]"
              data-testid="admin-email-input" />
          </div>
          <div>
            <Label className="text-zinc-300 mb-2 block">Contraseña</Label>
            <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••"
              className="bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158]"
              data-testid="admin-password-input" />
          </div>
          {error && <p className="text-red-400 text-sm" data-testid="admin-login-error">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full bg-[#E5C158] text-black hover:bg-[#FBE698] font-semibold py-3" data-testid="admin-login-btn">
            {loading ? "Ingresando..." : "Ingresar"}
          </Button>
        </form>
      </div>
    </div>
  );
}
