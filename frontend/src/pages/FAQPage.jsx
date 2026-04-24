import { motion } from "framer-motion";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Question } from "@phosphor-icons/react";

const faqs = [
  { id: "confirm", q: "¿Cuándo quedan confirmados mis boletos?", a: "Tus boletos quedan confirmados cuando el pago aparece como aprobado por la pasarela de pago." },
  { id: "no-pay", q: "¿Qué pasa si selecciono números y no pago?", a: "Los números se apartan por tiempo limitado (15 minutos). Si no completas el pago, vuelven a estar disponibles." },
  { id: "multiple", q: "¿Puedo comprar varios boletos?", a: "Sí. Puedes seleccionar varios números en una misma compra." },
  { id: "check-paid", q: "¿Cómo sé si mi boleto está pagado?", a: "Puedes entrar al verificador de boletos e ingresar tu WhatsApp o número de boleto." },
  { id: "duplicate", q: "¿Qué pasa si dos personas eligen el mismo número?", a: "El sistema aparta temporalmente los números durante el proceso de pago. Una vez pagados, se bloquean definitivamente." },
  { id: "winner", q: "¿Cómo se elige al ganador?", a: "El método debe estar descrito en las bases del sorteo y alineado al permiso o dinámica legal correspondiente." },
  { id: "methods", q: "¿Qué métodos de pago aceptan?", a: "Aceptamos pagos con tarjeta de crédito y débito a través de nuestra pasarela segura (Stripe)." },
  { id: "refund", q: "¿Puedo obtener un reembolso?", a: "Consulta los términos y condiciones de cada sorteo para conocer la política de reembolsos aplicable." },
];

export default function FAQPage() {
  return (
    <div className="min-h-screen py-16 md:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <Question size={48} weight="duotone" className="text-[#E5C158] mx-auto mb-4" />
          <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-4" data-testid="faq-title">
            Preguntas frecuentes
          </h1>
        </motion.div>

        <Accordion type="single" collapsible className="space-y-3" data-testid="faq-accordion">
          {faqs.map((faq) => (
            <AccordionItem key={faq.id} value={faq.id} className="bg-[#0C0C0C] border border-white/10 px-6 data-[state=open]:border-[#E5C158]/30">
              <AccordionTrigger className="text-white hover:text-[#E5C158] text-left py-5" data-testid={`faq-trigger-${faq.id}`}>
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-zinc-400 leading-relaxed pb-5" data-testid={`faq-content-${faq.id}`}>
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
