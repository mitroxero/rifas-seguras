import { motion } from "framer-motion";
import { NumberCircleOne, NumberCircleTwo, NumberCircleThree, NumberCircleFour, NumberCircleFive } from "@phosphor-icons/react";

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };

const steps = [
  { id: "choose", icon: NumberCircleOne, title: "Elige tu sorteo", desc: "Selecciona el premio en el que deseas participar." },
  { id: "numbers", icon: NumberCircleTwo, title: "Escoge tus números", desc: "Puedes elegir tus números favoritos o usar la selección aleatoria." },
  { id: "pay", icon: NumberCircleThree, title: "Realiza tu pago", desc: "Paga de forma segura en línea." },
  { id: "confirm", icon: NumberCircleFour, title: "Recibe tu confirmación", desc: "Una vez confirmado tu pago, tus boletos quedan registrados." },
  { id: "wait", icon: NumberCircleFive, title: "Espera el sorteo", desc: "Consulta la fecha, transmisión y resultados oficiales." },
];

export default function HowToPage() {
  return (
    <div className="min-h-screen py-16 md:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#E5C158] mb-4">Guía</p>
          <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-4" data-testid="howto-title">
            Participar es muy sencillo
          </h1>
        </motion.div>

        <div className="space-y-0" data-testid="howto-steps">
          {steps.map((step) => (
            <motion.div key={step.id} initial="hidden" whileInView="visible" viewport={{ once: true }}
              variants={fadeUp} transition={{ duration: 0.5 }}
              className="flex gap-6 py-8 border-b border-white/10 last:border-0"
            >
              <div className="flex-shrink-0">
                <step.icon size={48} weight="duotone" className="text-[#E5C158]" />
              </div>
              <div>
                <h3 className="font-['Playfair_Display'] text-xl text-white mb-2">{step.title}</h3>
                <p className="text-zinc-400 leading-relaxed">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
