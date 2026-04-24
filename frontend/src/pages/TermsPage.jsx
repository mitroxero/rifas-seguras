import { motion } from "framer-motion";
import { FileText } from "@phosphor-icons/react";

export default function TermsPage() {
  return (
    <div className="min-h-screen py-16 md:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <FileText size={48} weight="duotone" className="text-[#E5C158] mb-4" />
          <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-8" data-testid="terms-title">
            Términos y Condiciones
          </h1>
        </motion.div>

        <div className="prose prose-invert max-w-none space-y-8 text-zinc-300 leading-relaxed text-sm">
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">1. Organizador</h2>
            <p>El presente sorteo es organizado por [Nombre del Organizador], con domicilio en [Dirección] y contacto a través de [correo/WhatsApp].</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">2. Objeto del Sorteo</h2>
            <p>El sorteo consiste en la venta de boletos numerados para participar por premios detallados en la página del sorteo activo correspondiente.</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">3. Participación</h2>
            <p>Podrán participar personas mayores de 18 años que adquieran uno o más boletos a través de la plataforma web y completen el pago correspondiente.</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">4. Boletos</h2>
            <p>Cada boleto tiene un número único. Los boletos se consideran válidos únicamente cuando el pago ha sido confirmado por la pasarela de pagos. Los boletos seleccionados pero no pagados se liberan automáticamente después de 15 minutos.</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">5. Precio y Pago</h2>
            <p>El precio de cada boleto está indicado en la página del sorteo. Los pagos se realizan a través de Stripe, pasarela regulada que acepta tarjetas de crédito y débito.</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">6. Selección del Ganador</h2>
            <p>El método para determinar al ganador se especifica en las bases de cada sorteo y puede incluir Lotería Nacional, transmisión en vivo u otra dinámica autorizada.</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">7. Entrega del Premio</h2>
            <p>El ganador será contactado por los medios proporcionados al momento de la compra. Las condiciones de entrega se detallan en cada sorteo.</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">8. Reembolsos</h2>
            <p>Los reembolsos se manejan según la política específica de cada sorteo. No se otorgan reembolsos una vez realizado el sorteo.</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">9. Postergación del Sorteo</h2>
            <p>En caso de postergación, los boletos mantienen su validez para la nueva fecha. Se notificará a los participantes por correo electrónico y/o WhatsApp.</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">10. Datos Personales</h2>
            <p>Los datos proporcionados se utilizan exclusivamente para el registro de participación, validación de pagos y contacto relacionado con el sorteo. No se comparten con terceros.</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">11. Permiso SEGOB</h2>
            <p>Este sorteo se realiza conforme a la normativa aplicable. Permiso SEGOB: [número de permiso, si aplica].</p>
          </section>
          <section>
            <h2 className="font-['Playfair_Display'] text-xl text-white mb-3">12. Contacto</h2>
            <p>Para cualquier duda o aclaración, contacta al organizador a través de los canales publicados en la sección de contacto del sitio web.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
