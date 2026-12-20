import { Practice, PracticeNotice } from './IntakeTools';
import { useContext, useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Check, X } from 'lucide-react';
import { triggerSubmissionWebhook } from '../config/siteConfig';
import { getSortedContent } from '../data/getSortedContent';
import {
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
  type PartnerSpecialty,
} from '../lib/firebase';
import { LanguageToggle, useLanguage } from '../lib/i18n';

interface PartnerApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Canonical Firestore enum values paired with localized display labels
const SPECIALTIES: { value: PartnerSpecialty; en: string; es: string }[] = [
  { value: 'Business Attorney', en: 'Business Attorney', es: 'Abogado de Negocios' },
  {
    value: 'Commercial Insurance Broker',
    en: 'Commercial Insurance Broker',
    es: 'Corredor de Seguros Comerciales',
  },
  { value: 'CPA / Bookkeeper', en: 'CPA / Bookkeeper', es: 'CPA / Contador' },
  {
    value: 'Digital Marketer / Web Partner',
    en: 'Digital Marketer / Web Partner',
    es: 'Marketing Digital / Socio Web',
  },
  { value: 'Commercial Printer', en: 'Commercial Printer', es: 'Imprenta Comercial' },
  { value: 'Other Trade Advisor', en: 'Other Trade Advisor', es: 'Otro Asesor Comercial' },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function PartnerApplicationModal({ isOpen, onClose }: PartnerApplicationModalProps) {
  const { lang } = useLanguage();
  const isEs = lang === 'es';
  const { partnerVettingStandards } = getSortedContent(lang);

  const [fullName, setFullName] = useState('');
  const [firmName, setFirmName] = useState('');
  const [specialty, setSpecialty] = useState<PartnerSpecialty>('Business Attorney');
  const [serviceArea, setServiceArea] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const practice = useContext(Practice);
  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (practice || isSubmitting) return;
    setError(null);

    if (fullName.trim().length < 2) {
      return setError(isEs ? 'Ingresa tu nombre completo.' : 'Enter your full name.');
    }
    if (firmName.trim().length < 2) {
      return setError(
        isEs ? 'Ingresa el nombre de tu firma o despacho.' : 'Enter your firm or company name.'
      );
    }
    if (serviceArea.trim().length < 2) {
      return setError(
        isEs ? 'Especifica la ciudad o estado que atiendes.' : 'Specify the metro or state you serve.'
      );
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      return setError(
        isEs ? 'Ingresa un correo electrónico válido.' : 'Enter a valid email address.'
      );
    }
    if (phone.trim().length < 7) {
      return setError(isEs ? 'Ingresa un teléfono directo.' : 'Enter a direct phone number.');
    }
    if (notes.trim().length < 5) {
      return setError(
        isEs
          ? 'Cuéntanos brevemente cómo ayudas a negocios de servicios independientes.'
          : 'Share a short note on how you serve independent service businesses.'
      );
    }

    setIsSubmitting(true);
    const appId = generateSafeId('partner');
    const path = `partnerApplications/${appId}`;

    const payload = {
      fullName: fullName.trim().slice(0, 120),
      firmName: firmName.trim().slice(0, 140),
      specialty,
      serviceArea: serviceArea.trim().slice(0, 140),
      email: email.trim().slice(0, 160),
      phone: phone.trim().slice(0, 40),
      notes: notes.trim().slice(0, 1500),
      status: 'New' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'partnerApplications', appId), payload);
      void triggerSubmissionWebhook('partner_application', {
        appId,
        fullName: payload.fullName,
        firmName: payload.firmName,
        specialty: payload.specialty,
      });
      setSubmitted(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setError(
          isEs
            ? 'No pudimos enviar tu solicitud en este momento. Intenta de nuevo.'
            : 'Could not submit your partner application right now. Please try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setFullName('');
    setFirmName('');
    setServiceArea('');
    setEmail('');
    setPhone('');
    setNotes('');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2B2F36]/75 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-modal-title"
    >
      <div className="bg-[#F4F1EA] border border-[#2B2F36] w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#FAF8F4] border-b border-[#D4CFC4] flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C85A28]">
              {isEs ? 'Red Concierge VIP · 5 Aliados Locales' : 'VIP Concierge Network · 5 Local Nodes'}
            </p>
            <h2
              id="partner-modal-title"
              className="font-display text-lg font-bold text-[#2B2F36]"
            >
              {isEs ? 'Postúlate como Aliado Local' : 'Apply as a Local Partner'}
            </h2>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <LanguageToggle />
            <button
              type="button"
              onClick={resetAndClose}
              className="w-10 h-10 flex items-center justify-center border border-[#D4CFC4] hover:border-[#2B2F36] text-[#2B2F36]"
              aria-label={isEs ? 'Cerrar solicitud de aliado' : 'Close partner application modal'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto">
          {submitted ? (
            <div className="bg-[#FAF8F4] border border-[#2B2F36] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#C85A28] font-mono text-xs">
                <Check className="w-4 h-4" />
                <span>{isEs ? 'Solicitud Registrada' : 'Application Recorded'}</span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#2B2F36]">
                {isEs
                  ? 'Gracias por postularte al Ecosistema de Aliados Sorted'
                  : 'Thank you for applying to the Sorted Partner Ecosystem'}
              </h3>
              <p className="text-sm text-[#5A606B] leading-relaxed">
                {isEs
                  ? 'Evaluamos personalmente a cada abogado, corredor de seguros, CPA, socio digital e imprenta para proteger a nuestros clientes. Revisaremos tus datos y te responderemos en 2 días hábiles.'
                  : 'We vet every attorney, broker, CPA, digital marketer, and commercial printer personally to protect our operators. We will review your details and follow up within 2 business days.'}
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="px-5 py-2.5 bg-[#2B2F36] text-[#F4F1EA] text-sm font-medium hover:bg-[#1e2126] transition-colors"
              >
                {isEs ? 'Cerrar Ventana' : 'Close Window'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <PracticeNotice />
              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-4 space-y-1.5">
                <p className="font-mono text-[11px] uppercase text-[#C85A28]">
                  {isEs ? 'Estándares de Selección de Aliados' : 'Partner Vetting Standards'}
                </p>
                <ul className="space-y-1 text-xs text-[#5A606B]">
                  {partnerVettingStandards.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                    {isEs ? 'Nombre Completo *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Elena Vance"
                    maxLength={120}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                    {isEs ? 'Firma / Despacho *' : 'Firm / Practice Name *'}
                  </label>
                  <input
                    type="text"
                    value={firmName}
                    onChange={(e) => setFirmName(e.target.value)}
                    placeholder={isEs ? 'Despacho Legal Vance' : 'Vance Small Business Law'}
                    maxLength={140}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                    {isEs ? 'Especialidad Local *' : 'Local Node Specialty *'}
                  </label>
                  <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value as PartnerSpecialty)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  >
                    {SPECIALTIES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {isEs ? s.es : s.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                    {isEs ? 'Ciudad / Área de Servicio *' : 'Metro / Service Area *'}
                  </label>
                  <input
                    type="text"
                    value={serviceArea}
                    onChange={(e) => setServiceArea(e.target.value)}
                    placeholder={isEs ? 'Ciudad / Estado' : 'Local Metro / State'}
                    maxLength={140}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                    {isEs ? 'Correo Electrónico *' : 'Email Address *'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="elena@vancelaw.com"
                    maxLength={160}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                    {isEs ? 'Teléfono Directo *' : 'Direct Phone *'}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 890-1122"
                    maxLength={40}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                  {isEs
                    ? 'Experiencia con Proveedores Independientes y Oficios *'
                    : 'Experience with Independent Service Pros & Trades *'}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    isEs
                      ? 'Cuéntanos a qué negocios de servicios atiendes, tu tiempo de respuesta y paquetes para pequeños negocios...'
                      : 'Share the service businesses you support, response turnaround, and flat-fee or small-business packages...'
                  }
                  maxLength={1500}
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#D4CFC4] focus:border-[#2B2F36] text-sm outline-none resize-y"
                />
              </div>

              {error && (
                <p className="text-xs text-[#C85A28] bg-[#C85A28]/10 border border-[#C85A28] px-3 py-2">
                  {error}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-4 py-2.5 border border-[#D4CFC4] text-sm text-[#2B2F36] hover:border-[#2B2F36]"
                >
                  {isEs ? 'Cancelar' : 'Cancel'}
                </button>
                {!practice && <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] disabled:opacity-60 transition-colors"
                >
                  {isSubmitting
                    ? isEs
                      ? 'Enviando...'
                      : 'Submitting...'
                    : isEs
                    ? 'Enviar Solicitud de Aliado'
                    : 'Submit Partner Application'}
                </button>}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
