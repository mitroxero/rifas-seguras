import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { getCheckoutStatus } from "@/lib/api";
import { motion } from "framer-motion";
import { CheckCircle, Clock, XCircle, MagnifyingGlass, House } from "@phosphor-icons/react";

function getErrorContent(status) {
  if (status === "expired") {
    return {
      icon: <XCircle size={64} weight="duotone" className="text-red-400 mx-auto mb-6" />,
      title: "Sesión expirada",
      message: "Tu sesión de pago ha expirado. Los boletos han sido liberados.",
    };
  }
  if (status === "error") {
    return {
      icon: <XCircle size={64} weight="duotone" className="text-red-400 mx-auto mb-6" />,
      title: "Error al verificar",
      message: "No pudimos verificar tu pago. Si realizaste el pago, contacta soporte.",
    };
  }
  return {
    icon: <Clock size={64} weight="duotone" className="text-yellow-400 mx-auto mb-6" />,
    title: "Pago pendiente",
    message: "Tu pago está siendo procesado. Recibirás confirmación pronto.",
  };
}

function SuccessView({ order }) {
  const tickets = order.ticket_numbers || [];
  return (
    <div className="min-h-screen py-16 md:py-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="text-center">
          <CheckCircle size={64} weight="duotone" className="text-[#E5C158] mx-auto mb-6" />
          <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-4" data-testid="confirmation-title">
            Pago recibido. Tus boletos están confirmados.
          </h1>
          <p className="text-zinc-400 mb-8">
            Gracias por participar, <span className="text-white font-semibold">{order.buyer_name}</span>.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-[#0C0C0C] border border-[#E5C158]/30 p-8"
        >
          <h3 className="font-['Playfair_Display'] text-xl text-white mb-4">Tus boletos registrados</h3>
          <div className="flex flex-wrap gap-2 mb-6">
            {tickets.map((n) => (
              <span key={`confirmed-${n}`} className="px-3 py-1.5 bg-[#E5C158]/20 text-[#E5C158] text-sm font-mono border border-[#E5C158]/30">
                {String(n).padStart(5, "0")}
              </span>
            ))}
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-white/10 pb-2">
              <span className="text-zinc-400">Estatus</span>
              <span className="text-[#E5C158] font-semibold" data-testid="payment-status">Pagado</span>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-2">
              <span className="text-zinc-400">Total pagado</span>
              <span className="text-white">${order.total_amount?.toLocaleString()} MXN</span>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-2">
              <span className="text-zinc-400">Orden</span>
              <span className="text-white font-mono text-xs">{order.id?.slice(0, 12)}...</span>
            </div>
          </div>
        </motion.div>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <Link to="/verificar" className="flex items-center justify-center gap-2 px-4 py-3 border border-white/20 text-white hover:bg-white/5 transition-colors text-sm" data-testid="verify-link">
            <MagnifyingGlass size={18} /> Verificar boletos
          </Link>
          <Link to="/" className="flex items-center justify-center gap-2 px-4 py-3 border border-white/20 text-white hover:bg-white/5 transition-colors text-sm" data-testid="home-link">
            <House size={18} /> Volver al inicio
          </Link>
        </div>
        <p className="mt-6 text-xs text-zinc-500 text-center">
          Guarda esta información. También podrás consultar tus boletos en cualquier momento usando tu número de WhatsApp o número de boleto.
        </p>
      </div>
    </div>
  );
}

function ErrorView({ status }) {
  const content = getErrorContent(status);
  return (
    <div className="min-h-screen flex items-center justify-center py-16">
      <div className="max-w-md mx-auto px-4 text-center">
        {content.icon}
        <h1 className="font-['Playfair_Display'] text-2xl text-white mb-4">{content.title}</h1>
        <p className="text-zinc-400 mb-8">{content.message}</p>
        <Link to="/" className="inline-flex items-center px-6 py-3 bg-[#E5C158] text-black font-semibold hover:bg-[#FBE698] transition-colors">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState("loading");
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (!sessionId) { setStatus("error"); return; }
    let attemptCount = 0;
    const maxAttempts = 10;

    const poll = async () => {
      try {
        const res = await getCheckoutStatus(sessionId);
        if (res.data.payment_status === "paid") {
          setStatus("paid");
          setOrder(res.data.order);
        } else if (res.data.payment_status === "expired") {
          setStatus("expired");
        } else if (attemptCount < maxAttempts) {
          attemptCount++;
          setTimeout(poll, 2000);
        } else {
          setStatus("pending");
        }
      } catch (err) {
        console.error("Error polling payment status:", err);
        if (attemptCount < 5) {
          attemptCount++;
          setTimeout(poll, 2000);
        } else {
          setStatus("error");
        }
      }
    };
    poll();
  }, [sessionId]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-[#E5C158] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-zinc-400">Verificando tu pago...</p>
        </div>
      </div>
    );
  }

  if (status === "paid" && order) {
    return <SuccessView order={order} />;
  }

  return <ErrorView status={status} />;
}
