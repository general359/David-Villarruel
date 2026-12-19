import { useEffect } from 'react';
import { X } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useLanguage, type Lang } from '../lib/i18n';

export type LegalDocType = 'privacy' | 'terms' | 'credit';

interface LegalModalProps {
  docType: LegalDocType | null;
  onClose: () => void;
}

const LEGAL_CONTENT: Record<
  Lang,
  Record<LegalDocType, { kicker: string; title: string; sections: { heading: string; body: string }[] }>
> = {
  en: {
    privacy: {
      kicker: 'Trust & Data Stewardship',
      title: 'Privacy Policy',
      sections: [
        {
          heading: 'Information We Collect',
          body: 'When you complete our Launchpad intake, 01. Positioning worksheet, or Partner Ecosystem Application, we collect the contact details and operational answers you voluntarily submit so we can prepare your diagnostic roadmap and finished assets.',
        },
        {
          heading: 'How Your Operational Data Is Used',
          body: 'Your business numbers, client descriptions, and pricing details are used strictly to diagnose operational bottlenecks and deliver Sorted Ventures assets. We never sell, rent, or publish your private operational data to third parties or competitors.',
        },
        {
          heading: 'VIP Partner Introductions',
          body: 'Warm introductions to vetted local attorneys, commercial insurance brokers, CPAs, digital partners, or commercial printers occur only with your explicit approval during 07. Protection or your Horizon graduation close.',
        },
        {
          heading: 'Data Removal & Inquiries',
          body: `To request deletion of your diagnostic or intake records at any time, email ${SITE_CONFIG.contactEmail}.`,
        },
      ],
    },
    terms: {
      kicker: 'Engagement Scope & Boundaries',
      title: 'Terms of Service',
      sections: [
        {
          heading: 'Operational Assets—Not Legal or Tax Advice',
          body: 'Sorted Ventures delivers operational architecture, service menus, checklists, pricing frameworks, and financial scorecards. We are not a law firm, insurance agency, or CPA practice; formal legal contracts, insurance policies, and tax filings are executed directly with vetted licensed professionals.',
        },
        {
          heading: 'Flat-Fee Deliverables & Revisions',
          body: 'All modular engagements are priced at a transparent flat fee with zero hourly billing surprises. Every deliverable includes one structured round of refinement during your live handoff call.',
        },
        {
          heading: 'Ownership of Finished Assets',
          body: 'Upon payment in full, you retain full rights to use, print, laminate, and run all customized operational assets built for your business internally. Proprietary Sorted Ventures frameworks and templates may not be resold as consulting products.',
        },
      ],
    },
    credit: {
      kicker: 'Launchpad Pricing Policy',
      title: '7-Day Credit & Refund Policy',
      sections: [
        {
          heading: '100% 7-Day Launchpad Credit',
          body: 'Your $195 Launchpad fee is credited in full toward any modular build bundle (Profit & Quoting Engine, Business-in-a-Box, B2B Commercial Scaling Sprint, or On-Site Fractional GM Overhaul) when you upgrade within 7 calendar days of receiving your 1-Page Spiral Diagnostic Roadmap.',
        },
        {
          heading: 'Launchpad & Single Brick Refunds',
          body: 'Because the $195 Launchpad and $250 Single Brick deliverables involve immediate custom operational synthesis (1–3 business days), fees are non-refundable once synthesis or your review call has commenced. If you cancel prior to synthesis starting, we refund 100% promptly.',
        },
        {
          heading: 'Questions on Billing',
          body: `Reach us directly at ${SITE_CONFIG.contactEmail} or ${SITE_CONFIG.contactPhone} with any billing or credit-window questions.`,
        },
      ],
    },
  },
  es: {
    privacy: {
      kicker: 'Confianza y Cuidado de Datos',
      title: 'Política de Privacidad',
      sections: [
        {
          heading: 'Información que Recopilamos',
          body: 'Cuando completas nuestro cuestionario de Launchpad, el formulario de 01. Posicionamiento o la solicitud de Aliado Local, guardamos los datos de contacto y respuestas operativas que compartes voluntariamente para preparar tu hoja de ruta y tus activos terminados.',
        },
        {
          heading: 'Cómo Usamos tus Datos Operativos',
          body: 'Tus números de negocio, perfiles de clientes y detalles de precios se utilizan estrictamente para diagnosticar fugas operativas y entregar tus activos de Sorted Ventures. Nunca vendemos, rentamos ni compartimos tu información privada con terceros ni competidores.',
        },
        {
          heading: 'Presentaciones con Aliados VIP',
          body: 'Las presentaciones cálidas con abogados, corredores de seguros, CPAs, socios digitales o imprentas locales ocurren únicamente con tu aprobación expresa durante 07. Protección o el cierre Horizonte.',
        },
        {
          heading: 'Eliminación de Datos y Consultas',
          body: `Para solicitar la eliminación de tus registros en cualquier momento, escribe a ${SITE_CONFIG.contactEmail}.`,
        },
      ],
    },
    terms: {
      kicker: 'Alcance y Límites del Servicio',
      title: 'Términos de Servicio',
      sections: [
        {
          heading: 'Activos Operativos—No Asesoría Legal ni Fiscal',
          body: 'Sorted Ventures entrega arquitectura operativa, menús de servicio, checklists, matrices de precios y tableros financieros. No somos un despacho jurídico, agencia de seguros ni firma de CPAs; los contratos legales, pólizas y declaraciones fiscales se ejecutan directamente con profesionales licenciados.',
        },
        {
          heading: 'Tarifas Fijas y Revisiones',
          body: 'Todos los paquetes modulares tienen tarifa fija transparente sin sorpresas por hora. Cada entregable incluye una ronda estructurada de ajustes durante tu llamada de entrega en vivo.',
        },
        {
          heading: 'Propiedad de los Activos Terminados',
          body: 'Al completar el pago total, conservas el derecho completo de usar, imprimir, laminar y operar internamente todos los activos personalizados construidos para tu negocio. Los marcos propietarios de Sorted Ventures no pueden revenderse como productos de consultoría.',
        },
      ],
    },
    credit: {
      kicker: 'Política de Precios de Launchpad',
      title: 'Política de Crédito a 7 Días y Reembolsos',
      sections: [
        {
          heading: 'Crédito 100% de Launchpad por 7 Días',
          body: 'Tu tarifa de $195 de Launchpad se acredita al 100% hacia cualquier paquete modular (Motor de Margen y Cotización, Negocio Llave en Mano, Sprint Comercial B2B o GM Fraccional en Sitio) si actualizas dentro de los 7 días calendario posteriores a recibir tu Hoja de Ruta Diagnóstica.',
        },
        {
          heading: 'Reembolsos de Launchpad y Pieza Individual',
          body: 'Dado que Launchpad ($195) y Pieza Individual ($250) implican síntesis operativa personalizada inmediata (1–3 días hábiles), no son reembolsables una vez iniciada la síntesis o la llamada de revisión. Si cancelas antes de comenzar, reembolsamos el 100% de inmediato.',
        },
        {
          heading: 'Preguntas de Facturación',
          body: `Escríbenos directamente a ${SITE_CONFIG.contactEmail} o llama al ${SITE_CONFIG.contactPhone} ante cualquier duda sobre pagos o tu ventana de crédito.`,
        },
      ],
    },
  },
};

export function LegalModal({ docType, onClose }: LegalModalProps) {
  const { lang } = useLanguage();

  useEffect(() => {
    if (!docType) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [docType, onClose]);

  if (!docType) return null;
  const content = LEGAL_CONTENT[lang][docType];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2B2F36]/75 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="bg-[#F4F1EA] border border-[#2B2F36] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#FAF8F4] border-b border-[#D4CFC4] flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
              {content.kicker}
            </p>
            <h2 id="legal-modal-title" className="font-display text-lg font-bold text-[#2B2F36]">
              {content.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center border border-[#D4CFC4] hover:border-[#2B2F36]"
            aria-label={lang === 'es' ? 'Cerrar políticas legales' : 'Close legal policy modal'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {content.sections.map((sec) => (
            <div key={sec.heading} className="space-y-1.5">
              <h3 className="font-display text-sm font-bold text-[#2B2F36]">{sec.heading}</h3>
              <p className="text-sm text-[#5A606B] leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 bg-[#FAF8F4] border-t border-[#D4CFC4] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[#2B2F36] text-[#F4F1EA] text-xs font-semibold hover:bg-[#1e2126]"
          >
            {lang === 'es' ? 'Cerrar' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
