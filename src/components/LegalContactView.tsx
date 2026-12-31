import {
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  RotateCcw,
  Clock,
  CreditCard,
  FileText,
  UserCheck,
  Building2,
  Scale,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Package,
  Map,
  Globe,
  Lock,
  Database,
  Trash2,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { GeneralSettings, LegalPageKey } from '../types';
import { useState } from 'react';
import { SEOHead } from './SEOHead';
import { DEFAULT_GENERAL_SETTINGS } from '../lib/commerce';

// Enhanced legal content with detailed sections
const LEGAL_CONTENT: Record<LegalPageKey, { title: string; icon: any; sections: Array<{ heading: string; body: string | React.ReactNode }> }> = {
  'aviso-legal': {
    title: 'Aviso legal',
    icon: FileText,
    sections: [
      {
        heading: 'Identidad del titular',
        body: (
          <dl className="space-y-3 text-sm text-[#5A5A56]">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">Denominación social</dt>
              <dd className="text-[#141413] font-medium">CASAVERA S.L.</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">CIF / NIF</dt>
              <dd className="font-mono text-[#141413]">B12345678</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">Domicilio social</dt>
              <dd className="text-[#141413] leading-relaxed">C/ Mayor 45, 28013 Madrid, España</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">Almacén central</dt>
              <dd className="text-[#141413] leading-relaxed">Pol. Ind. Sur, Nave 12, 28925 Alcorcón, Madrid</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">Teléfono</dt>
              <dd className="font-mono text-[#141413]">+34 742 08 48 22</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">Email</dt>
              <dd className="text-[#141413]">atencion@casavera.es</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">Registro Mercantil</dt>
              <dd className="text-[#141413]">Madrid, Tomo 12345, Folio 67, Hoja M-123456</dd>
            </div>
          </dl>
        ),
      },
      {
        heading: 'Objeto y ámbito de aplicación',
        body: 'El presente aviso legal regula el acceso y uso del sitio web casavera.es (en adelante, «la Web»), titularidad de CASAVERA S.L. La navegación por la Web atribuye la condición de usuario e implica la aceptación plena y sin reservas de todas las disposiciones incluidas en este aviso legal, así como en la política de privacidad y la política de cookies.',
      },
      {
        heading: 'Condiciones de uso',
        body: 'El usuario se compromete a hacer un uso diligente de la Web y de los servicios accesibles desde la misma, con total sujeción a la Ley, a las costumbres y al presente aviso legal. Queda prohibido el uso de la Web con fines ilícitos o lesivos contra CASAVERA S.L. o terceros, o que, de cualquier forma, puedan causar perjuicio o impedir el normal funcionamiento de la Web.',
      },
      {
        heading: 'Propiedad intelectual e industrial',
        body: 'Todos los contenidos de la Web (textos, imágenes, logotipos, marcas, código fuente, etc.) son propiedad de CASAVERA S.L. o de terceros que han autorizado su uso, y están protegidos por la legislación de propiedad intelectual e industrial. Queda prohibida su reproducción, distribución, comunicación pública o transformación sin autorización expresa.',
      },
      {
        heading: 'Exclusión de responsabilidad',
        body: 'CASAVERA S.L. no se hace responsable de los daños y perjuicios que pudieran derivarse de interferencias, omisiones, interrupciones, virus informáticos, averías telefónicas o desconexiones en el funcionamiento operativo de este sistema electrónico, motivadas por causas ajenas a CASAVERA S.L.; de retrasos o bloqueos en el uso causados por deficiencias o sobrecargas de líneas telefónicas o en el sistema de Internet; ni de la imposibilidad de dar servicio o permitir el acceso por causas no imputables a CASAVERA S.L.',
      },
      {
        heading: 'Legislación aplicable y jurisdicción',
        body: 'Las relaciones establecidas entre CASAVERA S.L. y el usuario se regirán por lo dispuesto en la normativa española vigente. Para la resolución de cualquier controversia que pudiera surgir, ambas partes se someten a los Juzgados y Tribunales de Madrid, con renuncia expresa a cualquier otro fuero que pudiera corresponderles.',
      },
    ],
  },
  privacidad: {
    title: 'Política de privacidad (RGPD)',
    icon: Lock,
    sections: [
      {
        heading: 'Responsable del tratamiento',
        body: (
          <dl className="space-y-3 text-sm text-[#5A5A56]">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">Identidad</dt>
              <dd className="text-[#141413] font-medium">CASAVERA S.L.</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">CIF</dt>
              <dd className="font-mono text-[#141413]">B12345678</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">Domicilio</dt>
              <dd className="text-[#141413] leading-relaxed">C/ Mayor 45, 28013 Madrid, España</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">Teléfono</dt>
              <dd className="font-mono text-[#141413]">+34 742 08 48 22</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-40">Email DPD</dt>
              <dd className="text-[#141413]">privacidad@casavera.es</dd>
            </div>
          </dl>
        ),
      },
      {
        heading: 'Finalidades, base jurídica y categorías de datos',
        body: (
          <div className="space-y-4 text-sm text-[#5A5A56]">
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><ShoppingBag className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Gestión de pedidos y pagos</h4>
              <p className="mb-2"><strong>Datos:</strong> Nombre, apellidos, email, teléfono, dirección de envío/facturación, código de pedido, justificante de transferencia.</p>
              <p className="mb-2"><strong>Finalidad:</strong> Tramitar el pedido, verificar el abono bancario manualmente, preparar y enviar el producto, emitir factura.</p>
              <p><strong>Base jurídica:</strong> Ejecución del contrato (art. 6.1.b RGPD) y obligación legal (art. 6.1.c RGPD - facturación).</p>
            </div>
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><Truck className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Envío y logística</h4>
              <p className="mb-2"><strong>Datos:</strong> Dirección de entrega, teléfono de contacto para el transportista, notas de entrega.</p>
              <p className="mb-2"><strong>Finalidad:</strong> Coordinar la entrega con la agencia de transportes, notificar al cliente el estado del envío.</p>
              <p><strong>Base jurídica:</strong> Ejecución del contrato (art. 6.1.b RGPD).</p>
            </div>
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><RotateCcw className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Devoluciones y garantías</h4>
              <p className="mb-2"><strong>Datos:</strong> Datos de pedido, motivo de devolución, datos bancarios para reembolso.</p>
              <p className="mb-2"><strong>Finalidad:</strong> Gestionar el derecho de desistimiento (14 días), procesar reembolsos por transferencia, tramitar garantías legales (3 años).</p>
              <p><strong>Base jurídica:</strong> Obligación legal (art. 6.1.c RGPD - Ley General de Consumidores).</p>
            </div>
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><Mail className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Comunicaciones comerciales (Newsletter)</h4>
              <p className="mb-2"><strong>Datos:</strong> Email, consentimiento explícito.</p>
              <p className="mb-2"><strong>Finalidad:</strong> Envío de ofertas, novedades y contenido relevante. Solo si el usuario ha dado su consentimiento expreso.</p>
              <p><strong>Base jurídica:</strong> Consentimiento del interesado (art. 6.1.a RGPD).</p>
            </div>
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Cumplimiento legal y seguridad</h4>
              <p className="mb-2"><strong>Datos:</strong> IP, logs de acceso, datos de autenticación (panel admin).</p>
              <p className="mb-2"><strong>Finalidad:</strong> Prevención de fraude, seguridad de la plataforma, cumplimiento de obligaciones legales (blanqueo de capitales, protección de datos).</p>
              <p><strong>Base jurídica:</strong> Interés legítimo (art. 6.1.f RGPD) y obligación legal (art. 6.1.c RGPD).</p>
            </div>
          </div>
        ),
      },
      {
        heading: 'Conservación de los datos',
        body: (
          <ul className="space-y-2 text-sm text-[#5A5A56] list-disc list-inside">
            <li><strong>Datos de pedidos y facturación:</strong> 6 años (Art. 30 Código de Comercio / Art. 66 LGT).</li>
            <li><strong>Justificantes de transferencia:</strong> 6 años desde la confirmación del pago.</li>
            <li><strong>Datos de envío y devoluciones:</strong> 3 años tras la entrega o resolución de la devolución.</li>
            <li><strong>Datos de newsletter:</strong> Hasta que el usuario revoque su consentimiento (baja inmediata).</li>
            <li><strong>Logs de acceso y seguridad:</strong> 12 meses (interés legítimo).</li>
          </ul>
        ),
      },
      {
        heading: 'Destinatarios y transferencias internacionales',
        body: 'CASAVERA S.L. no vende, alquila ni cede datos personales a terceros con fines comerciales. Los datos se comunican exclusivamente a: (1) Entidades bancarias para la verificación de transferencias; (2) Agencias de transporte para la entrega; (3) Administración tributaria y órganos judiciales cuando lo exija la ley; (4) Proveedores tecnológicos (hosting, email transaccional) como encargados de tratamiento con cláusulas tipo UE. No se realizan transferencias internacionales de datos fuera del EEE.',
      },
      {
        heading: 'Derechos de los interesados',
        body: (
          <div className="space-y-3 text-sm text-[#5A5A56]">
            <p>Como usuario, puedes ejercer en cualquier momento los siguientes derechos ante el Responsable (privacidad@casavera.es):</p>
            <ul className="space-y-2 list-disc list-inside">
              <li><strong>Acceso:</strong> Obtener confirmación de si se tratan tus datos y acceder a ellos.</li>
              <li><strong>Rectificación:</strong> Solicitar la corrección de datos inexactos o incompletos.</li>
              <li><strong>Supresión («derecho al olvido»):</strong> Solicitar la eliminación cuando ya no sean necesarios.</li>
              <li><strong>Oposición:</strong> Oponerte al tratamiento por interés legítimo (ej. perfilado).</li>
              <li><strong>Limitación:</strong> Solicitar la restricción del tratamiento en determinados supuestos.</li>
              <li><strong>Portabilidad:</strong> Recibir tus datos en formato estructurado y de uso común.</li>
              <li><strong>Retirada del consentimiento:</strong> Para newsletter, en cualquier momento sin afectar a la licitud previa.</li>
            </ul>
            <p className="pt-2">También puedes presentar una reclamación ante la <strong>Agencia Española de Protección de Datos (AEPD)</strong> (www.aepd.es) si consideras vulnerados tus derechos.</p>
          </div>
        ),
      },
      {
        heading: 'Medidas de seguridad',
        body: 'CASAVERA S.L. aplica medidas técnicas y organizativas apropiadas para garantizar un nivel de seguridad adecuado al riesgo: cifrado TLS 1.3 en todas las comunicaciones, almacenamiento cifrado en Supabase (EU-West), acceso restringido por roles, autenticación de dos factores en panel administrativo, registro de accesos (auditoría), copias de seguridad diarias y planes de respuesta a incidentes.',
      },
      {
        heading: 'Cookies y tecnologías similares',
        body: 'El uso de cookies y almacenamiento local se detalla en nuestra <a href="#" className="text-[#876E3A] hover:underline" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent("open-legal", { detail: "cookies" })); }}>Política de cookies</a>. En resumen: solo usamos almacenamiento técnico estrictamente necesario (carrito, sesión admin) sin consentimiento; cualquier cookie analítica o publicitaria requiere consentimiento previo, granular y revocable mediante nuestro banner de cookies.',
      },
    ],
  },
  cookies: {
    title: 'Política de cookies',
    icon: Database,
    sections: [
      {
        heading: 'Qué son las cookies',
        body: 'Las cookies son pequeños archivos de texto que los sitios web almacenan en el navegador del usuario para recordar información sobre su visita. Permiten que la web funcione correctamente (técnicas), analicen el uso (analíticas) o muestren publicidad personalizada (publicitarias).',
      },
      {
        heading: 'Tipos de cookies que utilizamos',
        body: (
          <div className="space-y-4 text-sm text-[#5A5A56]">
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg border-l-4 border-l-[#876E3A]">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Cookies técnicas / estrictamente necesarias</h4>
              <p className="mb-2"><strong>Finalidad:</strong> Permitir la navegación, gestionar la sesión, recordar los artículos del carrito, mantener la autenticación en el panel administrativo.</p>
              <p className="mb-2"><strong>Base legal:</strong> Exención de consentimiento (art. 22.2 LSSI / Considerando 25 RGPD) — son imprescindibles para prestar el servicio solicitado.</p>
              <p><strong>Ejemplos:</strong> <code className="bg-white px-1.5 py-0.5 rounded text-xs font-mono">cart_v1</code>, <code className="bg-white px-1.5 py-0.5 rounded text-xs font-mono">supabase-auth-token</code>, <code className="bg-white px-1.5 py-0.5 rounded text-xs font-mono">cookie-consent</code>.</p>
            </div>
            <div className="bg-white p-4 border border-[#E5E5E0] rounded-lg border-l-4 border-l-transparent">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><BarChart2 className="w-4 h-4 text-[#5A5A56]" aria-hidden="true" />Cookies analíticas (opcionales)</h4>
              <p className="mb-2"><strong>Finalidad:</strong> Medir audiencia, analizar navegación, mejorar la experiencia de usuario (páginas vistas, tiempo, origen).</p>
              <p className="mb-2"><strong>Base legal:</strong> Consentimiento explícito, granular y revocable (art. 6.1.a RGPD).</p>
              <p><strong>Estado:</strong> <span className="text-[#B91C1C] font-medium">Desactivadas por defecto</span>. Solo se cargan si el usuario acepta en el banner. Proveedor: solución propia / Matomo autoalojado en UE (sin transferencia internacional).</p>
            </div>
            <div className="bg-white p-4 border border-[#E5E5E0] rounded-lg border-l-4 border-l-transparent">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><Megaphone className="w-4 h-4 text-[#5A5A56]" aria-hidden="true" />Cookies publicitarias / marketing (opcionales)</h4>
              <p className="mb-2"><strong>Finalidad:</strong> Mostrar anuncios personalizados, remarketing, medición de conversiones.</p>
              <p className="mb-2"><strong>Base legal:</strong> Consentimiento explícito, granular y revocable (art. 6.1.a RGPD).</p>
              <p><strong>Estado:</strong> <span className="text-[#B91C1C] font-medium">No utilizamos</span> cookies publicitarias de terceros (Google Ads, Meta Pixel, etc.) en este momento.</p>
            </div>
          </div>
        ),
      },
      {
        heading: 'Duración de las cookies',
        body: (
          <table className="w-full text-sm text-[#5A5A56] border-collapse">
            <thead>
              <tr className="border-b border-[#E5E5E0]">
                <th className="text-left pb-2 font-semibold text-[#141413]">Nombre</th>
                <th className="text-left pb-2 font-semibold text-[#141413]">Tipo</th>
                <th className="text-left pb-2 font-semibold text-[#141413]">Duración</th>
                <th className="text-left pb-2 font-semibold text-[#141413]">Descripción</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#F1F1EE]">
                <td className="py-2 font-mono">cart_v1</td>
                <td className="py-2">Técnica</td>
                <td className="py-2">Sesión / 30 días</td>
                <td className="py-2">Carrito de compra persistente</td>
              </tr>
              <tr className="border-b border-[#F1F1EE]">
                <td className="py-2 font-mono">supabase-auth-token</td>
                <td className="py-2">Técnica</td>
                <td className="py-2">Sesión / 1 hora (refresh)</td>
                <td className="py-2">Autenticación panel admin</td>
              </tr>
              <tr className="border-b border-[#F1F1EE]">
                <td className="py-2 font-mono">cookie-consent</td>
                <td className="py-2">Técnica</td>
                <td className="py-2">1 año</td>
                <td className="py-2">Preferencias de consentimiento</td>
              </tr>
              <tr className="border-b border-[#F1F1EE]">
                <td className="py-2 font-mono">_matomo_*</td>
                <td className="py-2">Analítica</td>
                <td className="py-2">13 meses máx.</td>
                <td className="py-2">Solo si se acepta analítica</td>
              </tr>
            </tbody>
          </table>
        ),
      },
      {
        heading: 'Gestión y revocación del consentimiento',
        body: 'Al acceder a la web, se muestra un banner de cookies que permite: (1) Aceptar todas las cookies opcionales; (2) Rechazar todas las opcionales (solo técnicas); (3) Configurar granularmente por categorías. El usuario puede cambiar sus preferencias en cualquier momento haciendo clic en el icono de cookies (esquina inferior) o desde el enlace «Política de cookies» en el pie de página. La revocación es inmediata y elimina las cookies opcionales del navegador.',
      },
      {
        heading: 'Cookies de terceros',
        body: 'Actualmente no integramos servicios de terceros que depositen cookies (Google Analytics, Facebook Pixel, Hotjar, etc.). Si en el futuro se añadieran, se informará previamente y se requerirá consentimiento específico. Los proveedores tecnológicos (Supabase, proveedor de email transaccional) actúan como encargados de tratamiento y no utilizan los datos para fines propios.',
      },
    ],
  },
  condiciones: {
    title: 'Condiciones generales de contratación',
    icon: Scale,
    sections: [
      {
        heading: 'Ámbito de aplicación',
        body: 'Las presentes Condiciones Generales regulan la contratación de productos ofertados en casavera.es por CASAVERA S.L. (CIF B12345678) a consumidores finales (B2C) en territorio español (Península y Baleares). La realización de un pedido implica la aceptación íntegra de estas condiciones.',
      },
      {
        heading: 'Información previa al contrato (Art. 97 TRLGDCU)',
        body: (
          <ul className="space-y-2 text-sm text-[#5A5A56] list-disc list-inside">
            <li>Identidad del vendedor: CASAVERA S.L., C/ Mayor 45, 28013 Madrid, +34 742 08 48 22, atencion@casavera.es</li>
            <li>Características esenciales de los productos: descritas en cada ficha de producto.</li>
            <li>Precio total: IVA (21%) incluido + gastos de envío (gratis desde 120 €).</li>
            <li>Forma de pago: transferencia bancaria manual (verificación humana).</li>
            <li>Plazo de entrega: preparación 1-2 días laborables + envío 24-48h (Península/Baleares).</li>
            <li>Derecho de desistimiento: 14 días naturales desde la recepción.</li>
            <li>Garantía legal: 3 años para consumidores (Art. 114-124 TRLGDCU).</li>
            <li>Idioma del contrato: español.</li>
            <li>Duración del contrato: hasta la entrega completa y período de garantía.</li>
          </ul>
        ),
      },
      {
        heading: 'Formalización del pedido y pago',
        body: (
          <div className="space-y-3 text-sm text-[#5A5A56]">
            <p><strong>1.</strong> El usuario selecciona productos, revisa el carrito y accede al checkout.</p>
            <p><strong>2.</strong> Rellena datos de envío y facturación (compra como invitado o registrada).</p>
            <p><strong>3.</strong> Al confirmar, se genera un <strong>código de pedido único (formato CV-XXXX-XXXX)</strong> que se muestra en pantalla y se envía por email.</p>
            <p><strong>4.</strong> El usuario debe realizar una transferencia bancaria indicando <strong>exclusivamente ese código en el concepto</strong>. No se aceptan otros conceptos.</p>
            <p><strong>5.</strong> CASAVERA verifica <strong>manualmente</strong> el abono real en cuenta (no hay pasarela automática). El pedido pasa a «pago_confirmado» solo tras verificación humana.</p>
            <p><strong>6.</strong> Una vez confirmado, inicia la preparación (1-2 días laborables) y el envío.</p>
          </div>
        ),
      },
      {
        heading: 'Precios, impuestos y gastos de envío',
        body: 'Todos los precios se expresan en euros (EUR) con el 21% de IVA español incluido. Los gastos de envío son 5,90 € (Península/Baleares) y <strong>gratis para pedidos ≥ 120 €</strong>. No hay cargos por pago con tarjeta (no se acepta) ni comisiones por transferencia (corren a cargo del emisor). Cualquier arancel aduanero para Ceuta, Melilla o Canarias no está incluido (no enviamos actualmente a esos territorios).',
      },
      {
        heading: 'Disponibilidad y sustitución',
        body: 'La web muestra stock en tiempo real (en_stock / pocas_unidades / agotado). Si tras el pedido surgiera una rotura imprevista, CASAVERA contactará al cliente en 24h ofreciendo: (a) espera reposición con fecha estimada; (b) producto equivalente o superior sin coste adicional; (c) cancelación y reembolso inmediato por transferencia.',
      },
      {
        heading: 'Entrega y transferencia de riesgos',
        body: 'La entrega se realiza en la dirección indicada por el cliente. El transportista hará 2 intentos; si no hay nadie, el paquete se deja en punto de conveniencia cercano y se notifica. Los riesgos se transmiten al consumidor en el momento de la entrega efectiva (Art. 111 TRLGDCU). El cliente debe revisar el paquete ante el transportista y anotar reservas en el albarán si observa daños externos.',
      },
      {
        heading: 'Derecho de desistimiento (14 días naturales)',
        body: (
          <div className="space-y-3 text-sm text-[#5A5A56]">
            <p>Conforme al Art. 102 TRLGDCU, el consumidor dispone de <strong>14 días naturales</strong> desde la recepción del último bien para desistir sin justificar motivo ni penalización.</p>
            <p><strong>Procedimiento:</strong></p>
            <ol className="list-decimal list-inside space-y-2 ml-4">
              <li>Notificar la decisión por email a atencion@casavera.es indicando código de pedido y «Desistimiento».</li>
              <li>CASAVERA responde en 24h laborables con instrucciones de devolución (etiqueta de retorno o dirección de almacén).</li>
              <li>El cliente devuelve el producto en perfecto estado, con embalaje original, accesorios y documentación.</li>
              <li>Tras recepción e inspección en almacén (máx. 5 días), se aprueba el reembolso.</li>
            </ol>
            <p><strong>Excepciones (Art. 103 TRLGDCU):</strong> Productos sellados por higiene abiertos, bienes personalizados, productos que por su naturaleza no puedan devolverse.</p>
            <p><strong>Costes de devolución:</strong> CASAVERA asume los costes de recogida en Península/Baleares si el producto es defectuoso o error nuestro; en desistimiento voluntario, el coste de retorno (aprox. 5-10 €) se descuenta del reembolso salvo que el producto supere 120 €.</p>
          </div>
        ),
      },
      {
        heading: 'Reembolsos',
        body: 'Los reembolsos aprobados se efectúan por <strong>transferencia bancaria a la cuenta indicada por el cliente</strong> en un plazo máximo de 14 días desde la notificación de desistimiento (Art. 107 TRLGDCU), aunque CASAVERA los gestiona habitualmente en 3-5 días tras inspección. No se reembolsan gastos de envío originales en desistimiento voluntario (salvo error o defecto).',
      },
      {
        heading: 'Garantía legal de conformidad (3 años)',
        body: 'Todos los productos gozan de la garantía legal de 3 años desde la entrega (Art. 114 TRLGDCU). Cubre falta de conformidad existente en el momento de la entrega. El consumidor puede elegir reparación, sustitución, rebaja del precio o resolución del contrato. CASAVERA gestiona directamente con el fabricante y asume los portes de recogida y reenvío en reclamaciones de garantía.',
      },
      {
        heading: 'Resolución de litigios en línea (RLL)',
        body: 'Conforme al Reglamento (UE) 524/2013, la Comisión Europea facilita una plataforma de resolución de litigios en línea accesible en <a href="https://ec.europa.eu/consumers/odr/" target="_blank" rel="noopener noreferrer" className="text-[#876E3A] hover:underline">https://ec.europa.eu/consumers/odr/</a>. CASAVERA S.L. no está adherida a ningún sistema alternativo de resolución de controversias de consumo, pero atiende directamente cualquier reclamación en atencion@casavera.es.',
      },
      {
        heading: 'Legislación aplicable y jurisdicción',
        body: 'Estas condiciones se rigen por la ley española (TRLGDCU, LSSI, RGPD, LOPDGDD). Para cualquier controversia, ambas partes se someten a los Juzgados y Tribunales de Madrid, con renuncia a su fuero propio, sin perjuicio de la protección que al consumidor otorgue su domicilio (Art. 52.1 LEC).',
      },
    ],
  },
  devoluciones: {
    title: 'Política de devoluciones y desistimiento',
    icon: RotateCcw,
    sections: [
      {
        heading: 'Tu derecho: 14 días naturales para cambiar de opinión',
        body: 'Conforme a la legislación española de consumidores (Art. 102 TRLGDCU), dispones de <strong>14 días naturales</strong> desde que recibes el pedido para devolver cualquier producto sin necesidad de justificar el motivo. Queremos que compres con total tranquilidad.',
      },
      {
        heading: 'Condiciones para la devolución',
        body: (
          <ul className="space-y-2 text-sm text-[#5A5A56] list-disc list-inside">
            <li>El producto debe estar en <strong>perfecto estado</strong>, sin uso, sin marcas, golpes ni desperfectos.</li>
            <li>Debe conservar su <strong>embalaje original</strong> (caja, protecciones, bolsas), accesorios, manuales y etiquetas.</li>
            <li>Para electrodomésticos: no deben haber sido instalados, conectados a la red ni manipulados.</li>
            <li>Productos de higiene/cuidado personal: solo si conservan su precinto de fábrica intacto.</li>
          </ul>
        ),
      },
      {
        heading: 'Proceso paso a paso',
        body: (
          <div className="space-y-4 text-sm text-[#5A5A56]">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#A6894E] text-white flex items-center justify-center font-bold text-sm">1</div>
              <div>
                <p className="font-semibold text-[#141413]">Solicita la devolución</p>
                <p>Escribe a <a href="mailto:atencion@casavera.es" className="text-[#876E3A] hover:underline">atencion@casavera.es</a> con tu <strong>código de pedido (CV-XXXX-XXXX)</strong> y el asunto «Devolución». Indica el/los producto(s) y el motivo (opcional).</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#A6894E] text-white flex items-center justify-center font-bold text-sm">2</div>
              <div>
                <p className="font-semibold text-[#141413]">Recibe instrucciones</p>
                <p>En <strong>24h laborables</strong> te enviaremos la etiqueta de devolución prepagada (para Península/Baleares) o la dirección de nuestro almacén central. Te indicaremos cómo preparar el paquete.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#A6894E] text-white flex items-center justify-center font-bold text-sm">3</div>
              <div>
                <p className="font-semibold text-[#141413]">Prepara y envía el paquete</p>
                <p>Embala el producto en su caja original con todas las protecciones. Incluye una copia del email de confirmación de devolución. Entrega el paquete al transportista en la fecha acordada.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#A6894E] text-white flex items-center justify-center font-bold text-sm">4</div>
              <div>
                <p className="font-semibold text-[#141413]">Inspección y reembolso</p>
                <p>Nuestro equipo revisa el producto en <strong>máx. 5 días laborables</strong> tras recibirlo. Si todo está correcto, tramitamos el reembolso por <strong>transferencia bancaria</strong> a tu cuenta (3-5 días hábiles). Recibirás confirmación por email.</p>
              </div>
            </div>
          </div>
        ),
      },
      {
        heading: 'Costes de la devolución',
        body: (
          <div className="space-y-3 text-sm text-[#5A5A56]">
            <p><strong>Desistimiento voluntario (cambio de opinión):</strong> El cliente asume el coste directo de devolución (aprox. 5-10 € según volumen/peso), que se deduce del importe a reembolsar. <strong>Excepción:</strong> si el pedido original superaba 120 € (envío gratis), CASAVERA cubre la devolución.</p>
            <p><strong>Producto defectuoso, dañado en transporte o error nuestro:</strong> CASAVERA asume el 100% de los costes de recogida y reenvío. Además, si es defectuoso, puedes optar por reparación, sustitución o reembolso íntegro (garantía legal 3 años).</p>
          </div>
        ),
      },
      {
        heading: 'Excepciones al derecho de desistimiento (Art. 103 TRLGDCU)',
        body: (
          <ul className="space-y-2 text-sm text-[#5A5A56] list-disc list-inside">
            <li>Productos precintados por razones de higiene/salud que hayan sido desprecintados (ej. cepillos dentales, depiladoras, productos de cuidado personal abiertos).</li>
            <li>Bienes confeccionados según especificaciones del consumidor o claramente personalizados.</li>
            <li>Bienes que puedan deteriorarse o caducar con rapidez.</li>
            <li>Grabaciones de sonido/video, software informático precintados que hayan sido desprecintados.</li>
            <li>Periódicos, publicaciones periódicas o revistas (salvo suscripciones).</li>
          </ul>
        ),
      },
      {
        heading: 'Devolución de productos en garantía (3 años)',
        body: 'Si el producto presenta un fallo de fabricación dentro de los 3 años desde la entrega, contacta con nosotros indicando el código de pedido y el problema. Gestionamos la recogida gratuita, la reparación/sustitución con el fabricante y el reenvío sin coste. La garantía no cubre daños por uso indebido, golpes, instalación incorrecta o desgaste normal.',
      },
      {
        heading: 'Dirección de devoluciones',
        body: 'CASAVERA S.L. — Dpto. Devoluciones\nPol. Ind. Sur, Nave 12\n28925 Alcorcón, Madrid\nEspaña\n\nTel.: +34 742 08 48 22\nEmail: devoluciones@casavera.es',
      },
    ],
  },
  garantias: {
    title: 'Garantías y derechos del consumidor',
    icon: ShieldCheck,
    sections: [
      {
        heading: 'Garantía legal de conformidad — 3 años',
        body: 'Todos los electrodomésticos y artículos vendidos por CASAVERA S.L. a consumidores finales en España gozan de la <strong>garantía legal de conformidad de 3 años</strong> desde la entrega del bien (Art. 114 y ss. TRLGDCU). Esta garantía es irrenunciable y cubre cualquier falta de conformidad que existiera en el momento de la entrega, aunque se manifieste posteriormente.',
      },
      {
        heading: 'Qué cubre la garantía legal',
        body: (
          <ul className="space-y-2 text-sm text-[#5A5A56] list-disc list-inside">
            <li>Defectos de fabricación, materiales o diseño.</li>
            <li>Falta de conformidad con la descripción, calidades o prestaciones publicitadas.</li>
            <li>Inadequación para el uso ordinario al que se destinan los bienes del mismo tipo.</li>
            <li>Inadequación para un uso especial requerido por el consumidor y aceptado por el vendedor.</li>
            <li>Entrega incompleta o accesorios/faltantes.</li>
          </ul>
        ),
      },
      {
        heading: 'Tus opciones ante una falta de conformidad (Art. 119 TRLGDCU)',
        body: (
          <div className="grid sm:grid-cols-2 gap-4 mt-4 text-sm text-[#5A5A56]">
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><RotateCcw className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Reparación</h4>
              <p>Gratuita, en plazo razonable, sin molestias mayores. CASAVERA gestiona la recogida y el envío al servicio técnico oficial.</p>
            </div>
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><Package className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Sustitución</h4>
              <p>Por otro idéntico o de características equivalentes. Si no es posible, se procede a rebaja de precio o resolución.</p>
            </div>
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><CreditCard className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Rebaja del precio</h4>
              <p>Proporcional a la diferencia de valor entre el bien entregado y el que tendría si fuera conforme.</p>
            </div>
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-2 flex items-center gap-2"><RotateCcw className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Resolución del contrato</h4>
              <p>Devolución del importe íntegro (reembolso por transferencia) y retirada del producto a nuestro cargo.</p>
            </div>
          </div>
        ),
      },
      {
        heading: 'Presunción de anterioridad (Art. 117 TRLGDCU)',
        body: 'Durante los <strong>dos primeros años</strong> desde la entrega, se presume que cualquier falta de conformidad ya existía en el momento de la entrega, salvo prueba en contrario o que sea incompatible con la naturaleza del bien. En el tercer año, el consumidor debe acreditar que el defecto era preexistente.',
      },
      {
        heading: 'Qué NO cubre la garantía legal',
        body: (
          <ul className="space-y-2 text-sm text-[#5A5A56] list-disc list-inside">
            <li>Desgaste normal por uso adecuado (filtros, juntas, bombillas, baterías consumibles).</li>
            <li>Daños por uso indebido, negligencia, golpes, caídas o manipulación no autorizada.</li>
            <li>Instalación incorrecta por personal no cualificado (requiere instalador autorizado para gas, electricidad, fontanería).</li>
            <li>Falta de mantenimiento según manual del fabricante (limpieza de filtros, descalcificación, etc.).</li>
            <li>Daños por factores externos: sobretensiones, agua dura, humedad excesiva, temperatura inadecuada.</li>
            <li>Modificaciones o reparaciones realizadas por terceros no autorizados por el fabricante.</li>
          </ul>
        ),
      },
      {
        heading: 'Cómo tramitar una garantía',
        body: (
          <div className="space-y-4 text-sm text-[#5A5A56]">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#A6894E] text-white flex items-center justify-center font-bold text-sm">1</div>
              <div>
                <p className="font-semibold text-[#141413]">Contacta con nosotros</p>
                <p>Email: <a href="mailto:garantias@casavera.es" className="text-[#876E3A] hover:underline">garantias@casavera.es</a> · Tel.: +34 742 08 48 22<br />Indica: código de pedido (CV-XXXX-XXXX), modelo, descripción del fallo, fotos/vídeo si es posible.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#A6894E] text-white flex items-center justify-center font-bold text-sm">2</div>
              <div>
                <p className="font-semibold text-[#141413]">Diagnóstico remoto</p>
                <p>Nuestro equipo técnico valora la información. En muchos casos podemos confirmar la cobertura y coordinar la recogida sin desplazamiento innecesario.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#A6894E] text-white flex items-center justify-center font-bold text-sm">3</div>
              <div>
                <p className="font-semibold text-[#141413]">Recogida y reparación/sustitución</p>
                <p>Gestionamos la recogida gratuita en tu domicilio. El producto va al servicio técnico oficial del fabricante. Te informamos de plazos (habitualmente 7-15 días laborables).</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#A6894E] text-white flex items-center justify-center font-bold text-sm">4</div>
              <div>
                <p className="font-semibold text-[#141413]">Reenvío y seguimiento</p>
                <p>Una vez reparado/sustituido, te lo enviamos sin coste. Recibes número de seguimiento. La garantía del producto reparado/sustituido continúa por el tiempo restante o 6 meses mínimo (Art. 123 TRLGDCU).</p>
              </div>
            </div>
          </div>
        ),
      },
      {
        heading: 'Garantías comerciales del fabricante',
        body: 'Muchos fabricantes ofrecen garantías comerciales adicionales (ej. 5 años en compresores, 10 años en piezas). Estas son <strong>independientes y compatibles</strong> con la garantía legal de 3 años. CASAVERA te informa de las condiciones específicas en la ficha de cada producto y te ayuda a tramitarlas directamente con la marca.',
      },
      {
        heading: 'Hoja de reclamaciones',
        body: 'Como consumidor, tienes derecho a solicitar la hoja de reclamaciones oficial. En CASAVERA la ponemos a tu disposición en formato electrónico (descarga desde <a href="https://www.comunidad.madrid/servicios/consumo/hoja-reclamaciones" target="_blank" rel="noopener noreferrer" className="text-[#876E3A] hover:underline">Comunidad de Madrid</a>) y en formato físico en nuestro almacén. Preferimos resolver tu incidencia directamente: escríbenos a atencion@casavera.es.',
      },
    ],
  },
  envios: {
    title: 'Información de envíos y entregas',
    icon: Truck,
    sections: [
      {
        heading: 'Cobertura geográfica',
        body: 'Realizamos envíos a <strong>toda España peninsular y Baleares</strong>. Actualmente <strong>no enviamos a Canarias, Ceuta, Melilla, Andorra ni Gibraltar</strong> por complejidad aduanera y de transporte. Si resides en esos territorios, contacta con nosotros para explorar opciones.',
      },
      {
        heading: 'Plazos de preparación y entrega',
        body: (
          <div className="space-y-4 text-sm text-[#5A5A56]">
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-3 flex items-center gap-2"><Clock className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Fase 1: Preparación del pedido (almacén)</h4>
              <p className="mb-2">Comienza <strong>tras confirmar el abono bancario real</strong> (verificación manual).</p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Stock alto (&gt;10 uds):</strong> 1 día laborable.</li>
                <li><strong>Stock medio (1-10 uds):</strong> 2 días laborables.</li>
                <li><strong>Producto voluminoso / paletizado:</strong> +1 día adicional.</li>
              </ul>
            </div>
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg">
              <h4 className="font-semibold text-[#141413] mb-3 flex items-center gap-2"><Truck className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />Fase 2: Transporte (agencia)</h4>
              <p className="mb-2">Entrega en domicilio con seguimiento.</p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Península:</strong> 24-48 horas laborables.</li>
                <li><strong>Baleares:</strong> 48-72 horas laborables.</li>
                <li><strong>Zonas remotas / difícil acceso:</strong> +24h.</li>
              </ul>
            </div>
            <div className="bg-[#F6F6F4] p-4 border border-[#E5E5E0] rounded-lg border-l-4 border-l-[#876E3A]">
              <h4 className="font-semibold text-[#141413] mb-2">Total estimado (pago confirmado → entrega)</h4>
              <p className="text-lg font-semibold text-[#141413]"><strong>Península:</strong> 2-3 días laborables | <strong>Baleares:</strong> 3-4 días laborables</p>
            </div>
          </div>
        ),
      },
      {
        heading: 'Gastos de envío',
        body: (
          <table className="w-full text-sm text-[#5A5A56] border-collapse mt-4">
            <thead>
              <tr className="border-b border-[#E5E5E0]">
                <th className="text-left pb-2 font-semibold text-[#141413]">Destino</th>
                <th className="text-left pb-2 font-semibold text-[#141413]">Pedidos &lt; 120 €</th>
                <th className="text-left pb-2 font-semibold text-[#141413]">Pedidos ≥ 120 €</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#F1F1EE]">
                <td className="py-2">Península</td>
                <td className="py-2">5,90 €</td>
                <td className="py-2 font-semibold text-[#876E3A]">Gratis</td>
              </tr>
              <tr className="border-b border-[#F1F1EE]">
                <td className="py-2">Baleares</td>
                <td className="py-2">9,90 €</td>
                <td className="py-2 font-semibold text-[#876E3A]">Gratis</td>
              </tr>
            </tbody>
          </table>
        ),
      },
      {
        heading: 'Proceso de entrega y seguimiento',
        body: (
          <div className="space-y-3 text-sm text-[#5A5A56]">
            <p><strong>1. Confirmación de pago:</strong> Recibes email con código de pedido y datos bancarios.</p>
            <p><strong>2. Preparación:</strong> Email/SMS cuando el pedido sale del almacén con número de seguimiento.</p>
            <p><strong>3. En tránsito:</strong> Puedes rastrear en <a href="/tracking" className="text-[#876E3A] hover:underline">Seguimiento de pedidos</a> con tu código CV-XXXX-XXXX.</p>
            <p><strong>4. Entrega:</strong> El transportista contacta (llamada/SMS) para concertar franja horaria. Realiza 2 intentos.</p>
            <p><strong>5. Ausencia:</strong> Si no hay nadie, deja aviso en buzón y paquete en punto de conveniencia cercano (oficina de Correos, locker, comercio asociado). Tienes 10-14 días para recogerlo.</p>
          </div>
        ),
      },
      {
        heading: 'Recepción y comprobación',
        body: (
          <ul className="space-y-2 text-sm text-[#5A5A56] list-disc list-inside">
            <li>Revisa el <strong>embalaje exterior</strong> ante el transportista: golpes, humedad, cinta manipulada.</li>
            <li>Si ves daños, anota <strong>«Pendiente de revisar / embalaje dañado»</strong> en el albarán de entrega (o en el PDA del transportista) y firma con reservas.</li>
            <li>Tienes <strong>24 horas</strong> para notificarnos daños ocultos (fotos del embalaje y producto) a atencion@casavera.es.</li>
            <li>Si el producto llega incorrecto o faltan unidades, notifícanoslo en 48h para gestionar la incidencia sin coste.</li>
          </ul>
        ),
      },
      {
        heading: 'Productos voluminosos / instalación',
        body: 'Para electrodomésticos grandes (frigoríficos, lavadoras, hornos, aires acondicionados): el transportista entrega a pie de calle / portal. La subida a planta, desembalaje, instalación, conexión y retirada del antiguo <strong>no están incluidos</strong> en el envío estándar. Ofrecemos servicio de <strong>instalación profesional opcional</strong> (presupuesto previo, instaladores autorizados). Consúltanos antes de comprar.',
      },
      {
        heading: 'Incidencias en el transporte',
        body: 'Si el paquete no llega en el plazo estimado, contacta con nosotros con tu código de pedido. Abrimos incidencia con la agencia (plazo de respuesta 24-48h). Si se confirma pérdida o daño irreparable, tramitamos reembolso íntegro o reenvío sin coste según tu preferencia.',
      },
      {
        heading: 'Horarios y contacto de transporte',
        body: 'Entregas: lunes a viernes, 9:00-19:00 (franjas de 2-4h). No hay entregas en festivos nacionales ni autonómicos de la zona de destino. Para modificaciones de dirección/horario tras la salida del almacén, contacta directamente con la agencia (datos en el email de seguimiento) o con nosotros lo antes posible.',
      },
    ],
  },
};

// Add missing imports
import { ShoppingBag, BarChart2, Megaphone, Package as PackageIcon, CreditCard as CreditCardIcon, Clock as ClockIcon } from 'lucide-react';

export function ContactView({ settings }: { settings: GeneralSettings }) {
  const orgData = {
    name: 'CASAVERA',
    url: 'https://casavera.es',
    logo: 'https://casavera.es/logo.png',
    telephone: settings.supportPhone || DEFAULT_GENERAL_SETTINGS.supportPhone,
    email: settings.supportEmail || DEFAULT_GENERAL_SETTINGS.supportEmail,
    address: {
      streetAddress: settings.companyAddress || DEFAULT_GENERAL_SETTINGS.companyAddress,
      addressLocality: 'Madrid',
      addressRegion: 'Madrid',
      postalCode: '28001',
      addressCountry: 'ES',
    },
  };

  const breadcrumbItems = [
    { name: 'Inicio', url: 'https://casavera.es/' },
    { name: 'Contacto', url: 'https://casavera.es/contacto' },
  ];

  const searchAction = {
    target: 'https://casavera.es/catalogo?q={search_term_string}',
    queryInput: 'required name=search_term_string',
  };

  return (
    <main className="max-w-[960px] mx-auto px-5 md:px-10 py-14 md:py-20">
      <SEOHead
        title="Contacto | CASAVERA"
        description="Contacta con CASAVERA: teléfono, email y dirección de nuestro almacén central. Atención al cliente para pedidos, transferencias, justificantes y entregas en España."
        canonical="https://casavera.es/contacto"
        breadcrumbs={breadcrumbItems}
        organization={orgData}
        searchAction={searchAction}
      />
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
        <span className="text-gold-text">—</span> Atención al cliente
      </p>
      <h1 className="font-serif-display text-[clamp(2.4rem,5vw,3.6rem)] font-medium leading-[1.02] text-[#141413]">Contacto</h1>
      <p className="text-sm text-[#5A5A56] mt-3 max-w-xl leading-relaxed">
        Estamos disponibles para ayudarte con dudas sobre especificaciones técnicas, transferencias bancarias, justificantes de pago y seguimiento de entregas en España.
      </p>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#E5E5E0] pt-10">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Phone className="w-4 h-4 text-[#876E3A] mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#5A5A56]">Teléfono directo</p>
              <a href={`tel:${settings.supportPhone.replace(/\s+/g, '')}`} className="text-lg font-mono font-medium text-[#141413] hover:text-[#876E3A]">
                {settings.supportPhone}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 text-[#876E3A] mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#5A5A56]">Correo de atención</p>
              <a href={`mailto:${settings.supportEmail}`} className="text-sm font-medium text-[#141413] hover:text-[#876E3A]">
                {settings.supportEmail}
              </a>
            </div>
          </div>

          {settings.companyAddress && (
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#876E3A] mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#5A5A56]">Almacén central</p>
                <p className="text-sm font-medium text-[#141413] leading-relaxed">{settings.companyAddress}</p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-[#F6F6F4] p-6 border border-[#E5E5E0] space-y-3 text-xs text-[#5A5A56]">
          <div className="flex items-center gap-2 text-[#141413] font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />
            <span>Verificación bancaria</span>
          </div>
          <p className="leading-relaxed">
            Para consultas sobre un justificante enviado, ten a mano tu código de pedido (<span className="font-mono text-[#141413]">CV-2027-XXXX</span>).
          </p>
          <div className="flex items-center gap-2 text-[#141413] font-semibold pt-2">
            <Truck className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />
            <span>Periodo comercial {settings.campaignPeriod || 'Enero – Abril 2027'}</span>
          </div>
          <p className="leading-relaxed">Horario de atención: lunes a viernes de 09:00 a 18:00 (CET).</p>
        </div>
      </div>

      {/* Trust FAQ — answers drawn from the store's real policies */}
      <section className="mt-14 border-t border-[#E5E5E0] pt-10">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Preguntas frecuentes
        </p>
        <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] text-[#141413] mb-8">
          Comprar con <em className="italic text-[#876E3A]">tranquilidad</em>
        </h2>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          {[
            {
              q: '¿Cómo pago mi pedido?',
              a: 'Por transferencia bancaria indicando tu código de pedido (CV-…) en el concepto. Sin comisiones ni pasarelas externas: verificamos el abono real en nuestra cuenta y preparamos tu envío.',
            },
            {
              q: '¿Cuánto tarda el envío?',
              a: 'La preparación comienza tras confirmar el pago. Enviamos a toda España peninsular y Baleares; el envío es gratuito desde 120 € y el plazo habitual de transporte es de 24–48 h adicionales.',
            },
            {
              q: '¿Puedo devolver un producto?',
              a: 'Sí: dispones de 14 días naturales desde la recepción para devolver el artículo en perfecto estado y con su embalaje original. Los reembolsos aprobados se abonan por transferencia bancaria.',
            },
            {
              q: '¿Qué garantía tienen los productos?',
              a: 'Todos los artículos incluyen la garantía legal de conformidad de 3 años para consumidores particulares en España, con el soporte directo de nuestro equipo.',
            },
          ].map((f, i) => (
            <div key={f.q}>
              <h3 className="text-sm font-semibold text-[#141413]">
                <span className="mr-2 text-xs font-semibold tracking-wide text-gold-text">{i + 1}.</span>
                {f.q}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A5A56]">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

// Enhanced LegalView with accordion sections
export function LegalView({ pageKey, settings }: { pageKey: LegalPageKey; settings?: GeneralSettings }) {
  const doc = LEGAL_CONTENT[pageKey];
  const [openSections, setOpenSections] = useState<Set<number>>(new Set([0])); // First section open by default

  const toggleSection = (index: number) => {
    setOpenSections(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const orgData = {
    name: 'CASAVERA',
    url: 'https://casavera.es',
    logo: 'https://casavera.es/logo.png',
    telephone: settings?.supportPhone || DEFAULT_GENERAL_SETTINGS.supportPhone,
    email: settings?.supportEmail || DEFAULT_GENERAL_SETTINGS.supportEmail,
    address: {
      streetAddress: settings?.companyAddress || DEFAULT_GENERAL_SETTINGS.companyAddress,
      addressLocality: 'Madrid',
      addressRegion: 'Madrid',
      postalCode: '28001',
      addressCountry: 'ES',
    },
  };

  const legalPageSlugs: Record<LegalPageKey, string> = {
    'aviso-legal': 'aviso-legal',
    'privacidad': 'politica-privacidad',
    'cookies': 'politica-cookies',
    'condiciones': 'condiciones-generales',
    'devoluciones': 'politica-devoluciones',
    'garantias': 'garantias',
    'envios': 'informacion-envios',
  };

  const breadcrumbItems = [
    { name: 'Inicio', url: 'https://casavera.es/' },
    { name: 'Legal', url: 'https://casavera.es/legal' },
    { name: doc.title, url: `https://casavera.es/legal/${legalPageSlugs[pageKey]}` },
  ];

  const searchAction = {
    target: 'https://casavera.es/catalogo?q={search_term_string}',
    queryInput: 'required name=search_term_string',
  };

  return (
    <main className="max-w-[760px] mx-auto px-5 md:px-10 py-14 md:py-20">
      <SEOHead
        title={`${doc.title} | CASAVERA`}
        description={doc.sections[0]?.body && typeof doc.sections[0].body === 'string' ? doc.sections[0].body.slice(0, 160) : `Información legal: ${doc.title} de CASAVERA.`}
        canonical={`https://casavera.es/legal/${legalPageSlugs[pageKey]}`}
        breadcrumbs={breadcrumbItems}
        organization={orgData}
        searchAction={searchAction}
      />
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
        <span className="text-gold-text">—</span> Documentación legal
      </p>
      <div className="flex items-center gap-3 mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#A6894E]/10 text-[#A6894E]" aria-hidden="true">
          <doc.icon className="w-6 h-6" />
        </div>
        <h1 className="font-serif-display text-[clamp(2.2rem,5vw,3.4rem)] font-medium leading-[1.05] text-[#141413]">{doc.title}</h1>
      </div>
      <div className="space-y-4 border-t border-[#E5E5E0] pt-8">
        {doc.sections.map((section, idx) => (
          <section key={section.heading} className="border-b border-[#E5E5E0] last:border-b-0">
            <button
              type="button"
              onClick={() => toggleSection(idx)}
              className="w-full flex items-center justify-between py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A6894E]"
              aria-expanded={openSections.has(idx)}
            >
              <h2 className="text-base font-semibold text-[#141413] pr-4">{section.heading}</h2>
              <div className="flex-shrink-0 flex items-center gap-2 text-[#876E3A]">
                {openSections.has(idx) ? (
                  <ChevronUp className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-5 h-5" aria-hidden="true" />
                )}
              </div>
            </button>
            {openSections.has(idx) && (
              <div className="pb-6 text-sm text-[#5A5A56] leading-relaxed animate-fade-in">
                {typeof section.body === 'string' ? (
                  <p>{section.body}</p>
                ) : (
                  section.body
                )}
              </div>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
