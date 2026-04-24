import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { reserveTickets, createCheckout } from "@/lib/api";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ShieldCheck } from "@phosphor-icons/react";

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { raffleId, raffleSlug, ticketNumbers, ticketPrice, total, raffleName } = location.state || {};

  const [form, setForm] = useState({ fullname: "", phone: "", email: "", state: "", city: "" });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptAge, setAcceptAge] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!raffleId || !ticketNumbers?.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-400 mb-4">No hay boletos seleccionados</p>
          <Button onClick={() => navigate("/")} className="bg-[#E5C158] text-black hover:bg-[#FBE698]">Volver al inicio</Button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.fullname || !form.phone || !form.email || !form.state) {
      setError("Completa todos los campos obligatorios");
      return;
    }
    if (!acceptTerms || !acceptAge) {
      setError("Debes aceptar los términos y confirmar tu edad");
      return;
    }

    setLoading(true);
    try {
      // Reserve tickets
      const reserveRes = await reserveTickets({
        raffle_id: raffleId,
        ticket_numbers: ticketNumbers,
        buyer: form,
      });
      const orderId = reserveRes.data.order_id;

      // Create checkout session
      const checkoutRes = await createCheckout({
        order_id: orderId,
        origin_url: window.location.origin,
      });

      // Redirect to Stripe
      window.location.href = checkoutRes.data.url;
    } catch (err) {
      setError(err.response?.data?.detail || "Error al procesar tu orden. Intenta de nuevo.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 md:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#E5C158] mb-2">Paso 2 de 3</p>
          <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-2" data-testid="checkout-title">
            Datos del participante
          </h1>
          <p className="text-zinc-400 text-sm mb-10">
            Usaremos esta información para registrar tus boletos y contactarte en caso de resultar ganador.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Form */}
          <div className="md:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Label className="text-zinc-300 mb-2 block">Nombre completo *</Label>
                <Input
                  value={form.fullname}
                  onChange={(e) => setForm({ ...form, fullname: e.target.value })}
                  placeholder="Tu nombre completo"
                  className="bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158]"
                  data-testid="input-fullname"
                />
              </div>
              <div>
                <Label className="text-zinc-300 mb-2 block">WhatsApp (10 dígitos) *</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="5512345678"
                  maxLength={10}
                  className="bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158]"
                  data-testid="input-phone"
                />
              </div>
              <div>
                <Label className="text-zinc-300 mb-2 block">Correo electrónico *</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="tu@email.com"
                  className="bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158]"
                  data-testid="input-email"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-zinc-300 mb-2 block">Estado *</Label>
                  <Input
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    placeholder="Ej: Coahuila"
                    className="bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158]"
                    data-testid="input-state"
                  />
                </div>
                <div>
                  <Label className="text-zinc-300 mb-2 block">Ciudad</Label>
                  <Input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Ej: Torreón"
                    className="bg-white/5 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-[#E5C158]"
                    data-testid="input-city"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="terms"
                    checked={acceptTerms}
                    onCheckedChange={setAcceptTerms}
                    className="border-white/20 data-[state=checked]:bg-[#E5C158] data-[state=checked]:border-[#E5C158]"
                    data-testid="checkbox-terms"
                  />
                  <Label htmlFor="terms" className="text-sm text-zinc-400 cursor-pointer">
                    Acepto los <a href="/terminos" target="_blank" className="text-[#E5C158] underline">términos y condiciones</a>
                  </Label>
                </div>
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="age"
                    checked={acceptAge}
                    onCheckedChange={setAcceptAge}
                    className="border-white/20 data-[state=checked]:bg-[#E5C158] data-[state=checked]:border-[#E5C158]"
                    data-testid="checkbox-age"
                  />
                  <Label htmlFor="age" className="text-sm text-zinc-400 cursor-pointer">
                    Confirmo que soy mayor de edad
                  </Label>
                </div>
              </div>

              {error && <p className="text-red-400 text-sm" data-testid="checkout-error">{error}</p>}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#E5C158] text-black hover:bg-[#FBE698] font-semibold py-4 text-base disabled:opacity-50"
                data-testid="submit-checkout-btn"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    Procesando...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <ShieldCheck size={20} /> Ir a pago seguro
                  </span>
                )}
              </Button>

              <p className="text-xs text-zinc-500 text-center">
                Tus datos se usarán únicamente para registrar tu participación, validar tu pago y contactarte sobre este sorteo.
              </p>
            </form>
          </div>

          {/* Summary sidebar */}
          <div className="md:col-span-5">
            <div className="bg-[#0C0C0C] border border-white/10 p-6 sticky top-24">
              <h3 className="font-['Playfair_Display'] text-xl text-white mb-4">Tu orden</h3>
              <p className="text-sm text-zinc-400 mb-3">{raffleName}</p>
              <div className="flex flex-wrap gap-2 mb-4 max-h-32 overflow-y-auto">
                {ticketNumbers.map((n) => (
                  <span key={n} className="px-2 py-1 bg-[#E5C158]/20 text-[#E5C158] text-xs font-mono border border-[#E5C158]/30">
                    {String(n).padStart(5, "0")}
                  </span>
                ))}
              </div>
              <div className="border-t border-white/10 pt-4">
                <div className="flex justify-between text-sm text-zinc-400 mb-1">
                  <span>{ticketNumbers.length} boleto(s) x ${ticketPrice}</span>
                </div>
                <div className="flex justify-between text-lg font-semibold mt-2">
                  <span className="text-white">Total</span>
                  <span className="text-[#E5C158]" data-testid="order-total">${total?.toLocaleString()} MXN</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
