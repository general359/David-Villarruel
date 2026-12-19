import { useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Database,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { getSortedContent } from '../data/getSortedContent';
import {
  generateAutomatedDeliverable,
  type GeneratedDeliverableResult,
  type LaunchpadInputPayload,
  type PositioningInputPayload,
} from '../lib/deliverables';
import {
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
  type IdealBuyerProfile,
  type RevenueTier,
  type TeamSize,
} from '../lib/firebase';
import { LanguageToggle, useLanguage } from '../lib/i18n';
import { DeliverableViewer } from './DeliverableViewer';
import { KamonMark } from './KamonMark';

interface OwnerTestSandboxProps {
  onReturnHome: () => void;
  onOpenAdmin: () => void;
  onOpenLaunchpadModal: () => void;
  onOpenPositioningPage: (params: { name?: string; business?: string; email?: string }) => void;
  onOpenMenuPage?: (params: { name?: string; business?: string; email?: string }) => void;
  onOpenJourneyPage?: (params: { name?: string; business?: string; email?: string }) => void;
  onOpenSystemsPage?: (params: { name?: string; business?: string; email?: string }) => void;
  onOpenPricingPage?: (params: { name?: string; business?: string; email?: string }) => void;
  onOpenConnectingPage?: (params: { name?: string; business?: string; email?: string }) => void;
  onOpenProtectionPage?: (params: { name?: string; business?: string; email?: string }) => void;
  onOpenScorecardPage?: (params: { name?: string; business?: string; email?: string }) => void;
  onOpenHorizonPage?: (params: { name?: string; business?: string; email?: string }) => void;
  onOpenPartnerModal: () => void;
}

type PersonaKey = 'bartender' | 'detailer' | 'beauty' | 'trade';

interface SamplePersona {
  key: PersonaKey;
  labelEn: string;
  labelEs: string;
  launchpadEn: LaunchpadInputPayload & { revenueTier: RevenueTier; teamSize: TeamSize };
  launchpadEs: LaunchpadInputPayload & { revenueTier: RevenueTier; teamSize: TeamSize };
  positioningEn: PositioningInputPayload;
  positioningEs: PositioningInputPayload;
}

const SAMPLE_PERSONAS: SamplePersona[] = [
  {
    key: 'bartender',
    labelEn: 'Private Bartender',
    labelEs: 'Coctelería Privada',
    launchpadEn: {
      fullName: 'Maya Patel',
      businessName: 'Copper Pour Mobile Bar',
      industry: 'Private Bartending & Event Mixology',
      revenueTier: '$100k–$500k',
      teamSize: '1–2 Helpers',
      webOrSocial: '@copperpourbar',
      email: 'maya@copperpour.example',
      phone: '(555) 234-5678',
      q1WhoPays:
        'Upscale wedding planners and corporate event hosts booking 80–200 guest receptions who want zero bar headaches.',
      q2WhyPickYou:
        'Our signature craft cocktails look incredible, we carry $2M liquor liability insurance, and we leave venues spotless.',
      q3FindAndBook:
        'Instagram DMs and planner referrals. I spend 45 minutes writing a custom quote from scratch for every single inquiry.',
      q4Communication:
        'Random texts at 10pm and scattered email threads. Clients keep adding mocktails or extra hours the week of the event.',
      q5HowPaid:
        'Zelle or Venmo mostly. Sometimes I forget to collect final payment before the event and chase invoices after.',
      q6ToolsAndWork:
        'Mobile bar cart, ice chests, glassware, garnish prep every Friday, and keeping everything tracked in my Notes app.',
      q7HelpAndMoney:
        'Two freelance bartenders I text for weekend gigs. All business and personal spending goes through one checking account.',
      q8Goal:
        'Stop quoting custom events for free, raise average event ticket by 30%, and book 25 high-margin weddings this year.',
    },
    launchpadEs: {
      fullName: 'Sofía Ramírez',
      businessName: 'Barra Móvil Cobre',
      industry: 'Coctelería Privada y Eventos',
      revenueTier: '$100k–$500k',
      teamSize: '1–2 Helpers',
      webOrSocial: '@barramovilcobre',
      email: 'sofia@barramovil.example',
      phone: '(555) 234-5678',
      q1WhoPays:
        'Planeadores de bodas y anfitriones corporativos con eventos de 80 a 200 invitados que buscan cero estrés en la barra.',
      q2WhyPickYou:
        'Nuestra coctelería artesanal se ve increíble, tenemos seguro de responsabilidad de licor de $2M y dejamos el lugar impecable.',
      q3FindAndBook:
        'Mensajes de Instagram y recomendaciones. Pierdo 45 minutos armando una cotización desde cero para cada consulta.',
      q4Communication:
        'Mensajes a las 10pm y correos dispersos. Los clientes agregan cócteles sin alcohol u horas extra la misma semana del evento.',
      q5HowPaid:
        'Zelle o transferencia. A veces olvido cobrar el saldo antes del evento y termino persiguiendo pagos después.',
      q6ToolsAndWork:
        'Barra móvil, hieleras, cristalería, preparación de insumos los viernes y todo anotado en las notas de mi celular.',
      q7HelpAndMoney:
        'Dos bartenders independientes por evento. Todo el dinero personal y del negocio entra a la misma cuenta bancaria.',
      q8Goal:
        'Dejar de cotizar gratis a la medida, subir 30% el ticket promedio y cerrar 25 bodas rentables este año.',
    },
    positioningEn: {
      fullName: 'Maya Patel',
      businessName: 'Copper Pour Mobile Bar',
      email: 'maya@copperpour.example',
      oneLineSummary:
        'Turnkey craft mobile bartending for weddings and VIP corporate receptions.',
      q1CoreFocus:
        'Full-service craft cocktail bar packages for 100–200 guest weddings and corporate mixers with custom menu cards and zero host stress.',
      q2CommodityTrap:
        'Last-minute backyard birthday parties, $200 beer-and-wine pouring gigs, and custom 12-drink menus for tiny budgets.',
      q3BuyerProfiles: [
        {
          whoWritesCheck: 'Luxury wedding planners & engaged couples with $50k+ event budgets',
          trigger: 'Booking a dry-hire venue that requires licensed, insured mobile bar staff',
          whyHighProfit:
            'They pay 50% deposits immediately, respect fixed package menus, and refer 3–4 weddings per season.',
        },
        {
          whoWritesCheck: 'Corporate office managers & agency event leads',
          trigger: 'Quarterly client appreciation nights and product launches',
          whyHighProfit:
            'Weekday bookings, fast corporate card payment, and repeat bookings every quarter.',
        },
      ],
      q4PainsSelected: [
        'Surprise bills or hidden fees',
        'No-shows or blown timelines',
        'Legal, safety, or liability risk',
        'Having to babysit or chase updates',
      ],
      q4PainsOther: 'Long bar lines ruining the flow of the reception or running out of ice mid-party.',
      q5DreamState:
        'Guests rave about the signature cocktails, zero bar line bottlenecks, and the host never thinks about ice, mixers, or cleanup.',
      q6SignatureStandard:
        'Guaranteed $2M liquor liability COI sent 14 days early, zero-wait batch prep system, and a spotless venue walkthrough before load-out.',
      q7AntiAvatarSelected: [
        'Tries to haggle or price-shop every line item',
        'Refuses deposits or wants to pay whenever',
        'Last-minute panic buyer with zero respect for schedule',
        'Wants to supply cheap materials/ingredients themselves',
      ],
      q7AntiAvatarOther: 'Hosts asking us to serve underage guests or bypass venue insurance rules.',
    },
    positioningEs: {
      fullName: 'Sofía Ramírez',
      businessName: 'Barra Móvil Cobre',
      email: 'sofia@barramovil.example',
      oneLineSummary:
        'Coctelería móvil llave en mano para bodas y recepciones corporativas VIP.',
      q1CoreFocus:
        'Paquetes completos de barra artesanal para bodas y eventos corporativos de 100–200 invitados con menú impreso y cero estrés para el anfitrión.',
      q2CommodityTrap:
        'Fiestas caseras de último minuto, trabajos baratos de solo servir cerveza y menús personalizados de 12 tragos con presupuesto mínimo.',
      q3BuyerProfiles: [
        {
          whoWritesCheck: 'Planeadores de bodas y parejas con eventos de alto nivel',
          trigger: 'Alquilar un jardín o salón que exige barra asegurada y personal certificado',
          whyHighProfit:
            'Pagan 50% de anticipo al instante, respetan paquetes cerrados y recomiendan varias bodas por temporada.',
        },
        {
          whoWritesCheck: 'Coordinadores de eventos corporativos y agencias',
          trigger: 'Lanzamientos de marca y cenas trimestrales con clientes',
          whyHighProfit:
            'Eventos entre semana, pago rápido con tarjeta corporativa y contratación recurrente.',
        },
      ],
      q4PainsSelected: [
        'Cobros sorpresa o cargos ocultos',
        'Incumplimientos o retrasos',
        'Riesgo legal, de seguridad o responsabilidad',
        'Tener que supervisar o perseguir avances',
      ],
      q4PainsOther: 'Filas largas en la barra o quedarse sin hielo a mitad de la fiesta.',
      q5DreamState:
        'Los invitados halagan los cócteles firma, no hay filas en la barra y el anfitrión jamás se preocupa por hielo, insumos ni limpieza.',
      q6SignatureStandard:
        'Certificado de seguro de $2M entregado 14 días antes, sistema de servicio sin filas y entrega del salón impecable.',
      q7AntiAvatarSelected: [
        'Intenta regatear o cuestionar cada renglón',
        'Rechaza anticipos o quiere pagar cuando guste',
        'Compra en pánico de último minuto sin respetar tiempos',
        'Quiere poner materiales o insumos baratos por su cuenta',
      ],
      q7AntiAvatarOther: 'Anfitriones que piden saltarse reglas de seguridad o seguro del salón.',
    },
  },
  {
    key: 'detailer',
    labelEn: 'Mobile Detailer',
    labelEs: 'Detallado Móvil',
    launchpadEn: {
      fullName: 'Devon Brooks',
      businessName: 'Apex Surface Mobile Detailing',
      industry: 'Mobile Auto Detailing & Ceramic Coating',
      revenueTier: 'Solo Operator',
      teamSize: 'Solo',
      webOrSocial: '@apexsurfacedetail',
      email: 'devon@apexsurface.example',
      phone: '(555) 890-1122',
      q1WhoPays: 'Busy professionals with luxury SUVs, Teslas, and weekend sports cars who want showroom upkeep at their driveway.',
      q2WhyPickYou: 'I bring purified spot-free water, self-contained power, and paint-safe tools—no swirl marks.',
      q3FindAndBook: 'Google Business Profile and neighborhood referrals. People text asking "how much for an SUV?" and ghost when I quote.',
      q4Communication: 'Texts while I am holding a polisher. Zero automated reminders or prep instructions.',
      q5HowPaid: 'Square card reader or cash after I finish. Zero cancellation fee when people no-show.',
      q6ToolsAndWork: 'Equipped van, pressure washer, steam extractor, ceramic supplies, plus 2 hours of evening quoting.',
      q7HelpAndMoney: 'Just me. Chemicals, fuel, van insurance, and groceries all hit the same debit card.',
      q8Goal: 'Lock in 40 recurring monthly maintenance clients and clear $12k/month without working Sundays.',
    },
    launchpadEs: {
      fullName: 'Diego Morales',
      businessName: 'Detallado Móvil Ápice',
      industry: 'Detallado Automotriz Móvil y Cerámico',
      revenueTier: 'Solo Operator',
      teamSize: 'Solo',
      webOrSocial: '@apicedetallado',
      email: 'diego@apice.example',
      phone: '(555) 890-1122',
      q1WhoPays: 'Profesionistas con SUVs de lujo, Teslas y autos deportivos que quieren mantenimiento de agencia en su domicilio.',
      q2WhyPickYou: 'Llevo agua purificada sin manchas, energía propia y equipo seguro para la pintura—cero rayones.',
      q3FindAndBook: 'Google Maps y recomendaciones de vecinos. Me escriben "¿cuánto por una camioneta?" y desaparecen al cotizar.',
      q4Communication: 'Mensajes mientras estoy puliendo. Sin recordatorios ni instrucciones previas.',
      q5HowPaid: 'Lector de tarjeta o efectivo al terminar. Cero cargo por cancelación cuando no están en casa.',
      q6ToolsAndWork: 'Camioneta equipada, hidrolavadora, vaporizador, cerámicos y 2 horas cada noche respondiendo mensajes.',
      q7HelpAndMoney: 'Solo yo. Químicos, gasolina, seguro y gastos de casa salen de la misma tarjeta.',
      q8Goal: 'Asegurar 40 clientes de mantenimiento mensual y facturar $12k al mes sin trabajar domingos.',
    },
    positioningEn: {
      fullName: 'Devon Brooks',
      businessName: 'Apex Surface Mobile Detailing',
      email: 'devon@apexsurface.example',
      oneLineSummary: 'Self-contained luxury mobile detailing and ceramic protection at your driveway.',
      q1CoreFocus: 'Full interior restoration + 1-step paint enhancement and recurring monthly maintenance plans for luxury vehicles.',
      q2CommodityTrap: '$65 express wash-and-vacs and heavily neglected disaster vans that eat 7 hours for $200.',
      q3BuyerProfiles: [
        {
          whoWritesCheck: 'Busy executives and dual-income families with $70k+ vehicles',
          trigger: 'Zero time to sit at a car wash and fear of automated brushes scratching paint',
          whyHighProfit: 'Happily enroll in $180/mo recurring upkeep after their initial reset detail.',
        },
      ],
      q4PainsSelected: ['No-shows or blown timelines', 'Mess or property damage', 'Shoddy work that does not last'],
      q4PainsOther: 'Tunnel washes scratching black trim and leaving water spots.',
      q5DreamState: 'Car looks better than delivery day without leaving their driveway, and stays spotless all year.',
      q6SignatureStandard: '100% deionized spot-free water, pH-neutral foam, and a written 18-point inspection sign-off.',
      q7AntiAvatarSelected: ['Tries to haggle or price-shop every line item', 'Refuses deposits or wants to pay whenever'],
      q7AntiAvatarOther: 'Expecting a $60 miracle on 3 years of pet hair and mold.',
    },
    positioningEs: {
      fullName: 'Diego Morales',
      businessName: 'Detallado Móvil Ápice',
      email: 'diego@apice.example',
      oneLineSummary: 'Detallado automotriz móvil autónomo y protección cerámica en tu domicilio.',
      q1CoreFocus: 'Restauración interior completa + corrección de brillo en 1 paso y planes mensuales de mantenimiento para autos de gama alta.',
      q2CommodityTrap: 'Lavados exprés de $65 y camionetas extremadamente descuidadas que toman 7 horas por $200.',
      q3BuyerProfiles: [
        {
          whoWritesCheck: 'Ejecutivos y familias ocupadas con vehículos de $70k+',
          trigger: 'Sin tiempo para autolavados y miedo a que los rodillos rayen la pintura',
          whyHighProfit: 'Contratan mantenimiento mensual de $180 tras el primer detallado profundo.',
        },
      ],
      q4PainsSelected: ['Incumplimientos o retrasos', 'Desorden o daños a la propiedad', 'Trabajo deficiente que no dura'],
      q4PainsOther: 'Autolavados automáticos que rayan el acabado negro y dejan gotas marcadas.',
      q5DreamState: 'El auto luce mejor que el día de agencia sin salir de casa y se mantiene impecable todo el año.',
      q6SignatureStandard: 'Agua 100% desionizada sin manchas, espuma pH neutro y revisión escrita de 18 puntos.',
      q7AntiAvatarSelected: ['Intenta regatear o cuestionar cada renglón', 'Rechaza anticipos o quiere pagar cuando guste'],
      q7AntiAvatarOther: 'Querer un milagro de $60 sobre 3 años de pelo de mascota y suciedad extrema.',
    },
  },
  {
    key: 'beauty',
    labelEn: 'Lash & Beauty Studio',
    labelEs: 'Estudio de Belleza',
    launchpadEn: {
      fullName: 'Camila Vega',
      businessName: 'Velvet Line Esthetics',
      industry: 'Bridal Lash & Brow Studio',
      revenueTier: 'Solo Operator',
      teamSize: 'Solo',
      webOrSocial: '@velvetlineesthetics',
      email: 'camila@velvetline.example',
      phone: '(555) 445-7788',
      q1WhoPays: 'Brides, bridesmaids, and professional women booking natural lash sets and brow laminations.',
      q2WhyPickYou: 'Retention lasts 4+ weeks with zero irritation and a calm, ultra-clean private suite.',
      q3FindAndBook: 'Instagram and word of mouth. Clients DM asking for custom pricing and squeeze-in appointments at 9pm.',
      q4Communication: 'Instagram DMs, personal texts, and booking app messages—no unified pre-care or late policy.',
      q5HowPaid: 'Square card on file sometimes, cash app other times. Last-minute cancellations cost me $400/week.',
      q6ToolsAndWork: 'Suite lease, medical-grade adhesives, sterilization between every client, and filming reels late at night.',
      q7HelpAndMoney: 'Solo studio owner. Suite rent, supplies, and personal bills all come out of one bank account.',
      q8Goal: 'Eliminate no-show leaks, launch bridal packages at $650+, and drop from 6 days/week to 4 focused days.',
    },
    launchpadEs: {
      fullName: 'Camila Vega',
      businessName: 'Estudio Línea Velour',
      industry: 'Estudio de Pestañas y Cejas para Novias',
      revenueTier: 'Solo Operator',
      teamSize: 'Solo',
      webOrSocial: '@lineavelour',
      email: 'camila@lineavelour.example',
      phone: '(555) 445-7788',
      q1WhoPays: 'Novias, damas y profesionistas que buscan pestañas naturales y laminado de cejas.',
      q2WhyPickYou: 'Retención superior a 4 semanas sin irritación en una cabina privada impecable y tranquila.',
      q3FindAndBook: 'Instagram y boca en boca. Escriben por DM pidiendo precios a medida y espacios de emergencia a las 9pm.',
      q4Communication: 'Mensajes en Instagram, WhatsApp y app de citas—sin política clara de retrasos ni cuidados previos.',
      q5HowPaid: 'Tarjeta a veces, efectivo o transferencia otras. Las cancelaciones de último minuto me cuestan $400/semana.',
      q6ToolsAndWork: 'Renta de cabina, adhesivos grado médico, esterilización entre citas y grabar reels de noche.',
      q7HelpAndMoney: 'Dueña independiente. Renta, insumos y gastos personales salen de la misma cuenta.',
      q8Goal: 'Eliminar pérdidas por inasistencias, lanzar paquetes de novia de $650+ y trabajar 4 días enfocados en vez de 6.',
    },
    positioningEn: {
      fullName: 'Camila Vega',
      businessName: 'Velvet Line Esthetics',
      email: 'camila@velvetline.example',
      oneLineSummary: 'Natural bridal lash & brow artistry engineered for 4-week retention.',
      q1CoreFocus: 'Signature Bridal Lash + Brow Prep Packages (trial + wedding week set) and loyal 3-week membership fills.',
      q2CommodityTrap: 'Cheap Groupon-style rush fills, fixing other salons’ damaged lashes for discount rates, and after-hours squeeze-ins.',
      q3BuyerProfiles: [
        {
          whoWritesCheck: 'Brides-to-be 3–6 months before their wedding',
          trigger: 'Wanting camera-ready lashes that look effortless in high-res photos without irritation',
          whyHighProfit: 'Books multi-visit package upfront with 50% deposit and brings bridesmaids.',
        },
      ],
      q4PainsSelected: ['Awkward or unprofessional experience', 'Shoddy work that does not last', 'Legal, safety, or liability risk'],
      q4PainsOther: 'Heavy, clumpy lashes that fall out in 5 days or sting eyes.',
      q5DreamState: 'Waking up effortless for the wedding and honeymoon with zero mascara and zero eye irritation.',
      q6SignatureStandard: 'Hospital-grade sterilization log, custom eye-mapping chart, and 72-hour retention guarantee.',
      q7AntiAvatarSelected: ['Refuses deposits or wants to pay whenever', 'Last-minute panic buyer with zero respect for schedule'],
      q7AntiAvatarOther: 'Showing up 25 minutes late with full waterproof mascara and demanding a full set.',
    },
    positioningEs: {
      fullName: 'Camila Vega',
      businessName: 'Estudio Línea Velour',
      email: 'camila@lineavelour.example',
      oneLineSummary: 'Diseño natural de pestañas y cejas para novias con retención de 4 semanas.',
      q1CoreFocus: 'Paquetes Firma de Novia (prueba + set de semana de boda) y membresías de retoque cada 3 semanas.',
      q2CommodityTrap: 'Retoques exprés con descuento, corregir trabajos dañados de otros salones a precio bajo y citas fuera de horario.',
      q3BuyerProfiles: [
        {
          whoWritesCheck: 'Novias entre 3 y 6 meses antes de su boda',
          trigger: 'Querer pestañas impecables en fotos sin pesadez ni irritación',
          whyHighProfit: 'Pagan el paquete completo con 50% de anticipo y traen a las damas.',
        },
      ],
      q4PainsSelected: ['Experiencia incómoda o poco profesional', 'Trabajo deficiente que no dura', 'Riesgo legal, de seguridad o responsabilidad'],
      q4PainsOther: 'Pestañas pesadas que se caen en 5 días o irritan los ojos.',
      q5DreamState: 'Despertar lista para la boda y luna de miel sin rímel y con cero irritación.',
      q6SignatureStandard: 'Bitácora de esterilización grado hospitalario, mapeo ocular personalizado y garantía de retención de 72 horas.',
      q7AntiAvatarSelected: ['Rechaza anticipos o quiere pagar cuando guste', 'Compra en pánico de último minuto sin respetar tiempos'],
      q7AntiAvatarOther: 'Llegar 25 minutos tarde con rímel a prueba de agua exigiendo set completo.',
    },
  },
  {
    key: 'trade',
    labelEn: 'Trade Shop ($500k–$2M)',
    labelEs: 'Taller de Oficios ($500k–$2M)',
    launchpadEn: {
      fullName: 'Marcus Holloway',
      businessName: 'Harbor Craft Cabinet & Paint',
      industry: 'Interior Cabinet Refinishing & Residential Painting',
      revenueTier: '$500k–$2M+',
      teamSize: '2–3+ Crews',
      webOrSocial: 'harborcraftpaint.com',
      email: 'marcus@harborcraft.example',
      phone: '(555) 612-3344',
      q1WhoPays: 'Homeowners in established neighborhoods upgrading kitchens without spending $60k on full gut remodels.',
      q2WhyPickYou: 'Factory-grade sprayed finish, HEPA dustless prep, and we finish a full kitchen in 5 days.',
      q3FindAndBook: 'Google ads, designer referrals, and yard signs. I drive 45 minutes to quote jobs that turn out to have $1,500 budgets.',
      q4Communication: 'Homeowners text my cell directly instead of the crew lead. Change orders get done verbally for free.',
      q5HowPaid: 'QuickBooks invoices—50% deposit, 50% on completion—but job costing is messy so I never know true margin per crew.',
      q6ToolsAndWork: 'Spray shop, 2 vans, 6 painters, and me putting out field fires all day then estimating at night.',
      q7HelpAndMoney: 'Two crew leads and a part-time bookkeeper who just categorizes bank feeds once a month.',
      q8Goal: 'Hit 50%+ gross margin on every crew, stop doing unpaid walkthroughs, and pull myself out of daily quoting.',
    },
    launchpadEs: {
      fullName: 'Marcos Herrera',
      businessName: 'Acabados Puerto Norte',
      industry: 'Restauración de Gabinetes y Pintura Residencial',
      revenueTier: '$500k–$2M+',
      teamSize: '2–3+ Crews',
      webOrSocial: 'puertonorteacabados.com',
      email: 'marcos@puertonorte.example',
      phone: '(555) 612-3344',
      q1WhoPays: 'Propietarios de casas residenciales que renuevan su cocina sin gastar $60k en demolición total.',
      q2WhyPickYou: 'Acabado de fábrica por aspersión, lijado sin polvo HEPA y entrega completa en 5 días.',
      q3FindAndBook: 'Google, diseñadores y letreros. Manejo 45 minutos para cotizar casas que resultan tener presupuesto de $1,500.',
      q4Communication: 'Los clientes escriben directo a mi celular en lugar del líder de cuadrilla. Los extras se aprueban de palabra gratis.',
      q5HowPaid: 'Facturas en QuickBooks—50% anticipo y 50% al entregar—pero sin costeo real por cuadrilla ni margen exacto.',
      q6ToolsAndWork: 'Taller de aspersión, 2 camionetas, 6 pintores y yo apagando fuegos todo el día y cotizando de noche.',
      q7HelpAndMoney: 'Dos líderes de cuadrilla y un contador de medio tiempo que solo clasifica gastos una vez al mes.',
      q8Goal: 'Lograr 50%+ de margen bruto por cuadrilla, eliminar visitas sin filtrar y salir de las cotizaciones diarias.',
    },
    positioningEn: {
      fullName: 'Marcus Holloway',
      businessName: 'Harbor Craft Cabinet & Paint',
      email: 'marcus@harborcraft.example',
      oneLineSummary: 'Factory-grade kitchen cabinet refinishing delivered dust-free in 5 days.',
      q1CoreFocus: 'Full kitchen cabinet refinishing using 2K catalyzed coatings in our spray shop with 5-day turnaround.',
      q2CommodityTrap: 'Single bedroom repainting, drywall patch handyman calls, and exterior touch-ups.',
      q3BuyerProfiles: [
        {
          whoWritesCheck: 'Homeowners in $650k+ homes renovating kitchens',
          trigger: 'Shocked by $55k cabinet replacement quotes and wanting a factory finish in 1 week',
          whyHighProfit: 'Average $7,800 ticket, indoor climate-controlled work, high repeat referrals.',
        },
        {
          whoWritesCheck: 'Interior designers managing kitchen refreshes',
          trigger: 'Need a reliable trade partner who protects designer reputation and hits deadlines',
          whyHighProfit: 'Pre-sold clients with zero haggling and steady year-round pipeline.',
        },
      ],
      q4PainsSelected: [
        'Surprise bills or hidden fees',
        'Mess or property damage',
        'No-shows or blown timelines',
        'Shoddy work that does not last',
      ],
      q4PainsOther: 'Paint peeling off cabinet doors after 6 months or dust covering the whole house.',
      q5DreamState: 'Looks like brand-new custom cabinetry in 5 days with zero kitchen dust and exact on-time handoff.',
      q6SignatureStandard: 'HEPA dustless containment, off-site door spraying in our dedicated booth, and a written 5-year chip warranty.',
      q7AntiAvatarSelected: [
        'Tries to haggle or price-shop every line item',
        'Micromanages your process or hovers over you',
        'Wants to supply cheap materials/ingredients themselves',
      ],
      q7AntiAvatarOther: 'Asking crews to paint walls or trim for free once we are already on site.',
    },
    positioningEs: {
      fullName: 'Marcos Herrera',
      businessName: 'Acabados Puerto Norte',
      email: 'marcos@puertonorte.example',
      oneLineSummary: 'Restauración de gabinetes con acabado de fábrica sin polvo en 5 días.',
      q1CoreFocus: 'Renovación completa de gabinetes de cocina con recubrimiento catalizado 2K en cabina de aspersión y entrega en 5 días.',
      q2CommodityTrap: 'Pintar una sola recámara, parches pequeños de drywall y retoques exteriores.',
      q3BuyerProfiles: [
        {
          whoWritesCheck: 'Propietarios de casas de $650k+ renovando cocina',
          trigger: 'Cotizaciones de $55k por cambiar cocina completa cuando buscan acabado de fábrica en 1 semana',
          whyHighProfit: 'Ticket promedio de $7,800, trabajo interior controlado y alta recomendación.',
        },
        {
          whoWritesCheck: 'Diseñadores de interiores coordinando renovaciones',
          trigger: 'Necesitan un aliado confiable que proteja su reputación y cumpla fechas',
          whyHighProfit: 'Clientes precalificados sin regateo y flujo constante todo el año.',
        },
      ],
      q4PainsSelected: [
        'Cobros sorpresa o cargos ocultos',
        'Desorden o daños a la propiedad',
        'Incumplimientos o retrasos',
        'Trabajo deficiente que no dura',
      ],
      q4PainsOther: 'Pintura que se descarapela en 6 meses o polvo invadiendo toda la casa.',
      q5DreamState: 'Cocina que luce como carpintería nueva en 5 días sin polvo y entrega puntual.',
      q6SignatureStandard: 'Contención sin polvo HEPA, puertas pintadas en cabina dedicada y garantía escrita de 5 años.',
      q7AntiAvatarSelected: [
        'Intenta regatear o cuestionar cada renglón',
        'Microgestiona tu proceso o está encima vigilando',
        'Quiere poner materiales o insumos baratos por su cuenta',
      ],
      q7AntiAvatarOther: 'Pedir a la cuadrilla pintar muros adicionales gratis ya estando en sitio.',
    },
  },
];

export function OwnerTestSandbox({
  onReturnHome,
  onOpenAdmin,
  onOpenLaunchpadModal,
  onOpenPositioningPage,
  onOpenMenuPage,
  onOpenJourneyPage,
  onOpenSystemsPage,
  onOpenPricingPage,
  onOpenConnectingPage,
  onOpenProtectionPage,
  onOpenScorecardPage,
  onOpenHorizonPage,
  onOpenPartnerModal,
}: OwnerTestSandboxProps) {
  const { lang } = useLanguage();
  const isEs = lang === 'es';
  const content = useMemo(() => getSortedContent(lang), [lang]);

  const [activeTool, setActiveTool] = useState<'launchpad' | 'positioning'>('launchpad');
  const [saveToDb, setSaveToDb] = useState(false);

  const [lpForm, setLpForm] = useState<
    LaunchpadInputPayload & { revenueTier: RevenueTier; teamSize: TeamSize }
  >(() => (isEs ? SAMPLE_PERSONAS[0].launchpadEs : SAMPLE_PERSONAS[0].launchpadEn));

  const [posForm, setPosForm] = useState<PositioningInputPayload>(() =>
    isEs ? SAMPLE_PERSONAS[0].positioningEs : SAMPLE_PERSONAS[0].positioningEn
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedDocId, setSavedDocId] = useState<string | null>(null);
  const [generatedResult, setGeneratedResult] = useState<GeneratedDeliverableResult | null>(null);

  const loadPersona = (persona: SamplePersona) => {
    setLpForm(isEs ? persona.launchpadEs : persona.launchpadEn);
    setPosForm(isEs ? persona.positioningEs : persona.positioningEn);
    setError(null);
    setSavedDocId(null);
  };

  const clearCurrentForm = () => {
    setError(null);
    setSavedDocId(null);
    setGeneratedResult(null);
    if (activeTool === 'launchpad') {
      setLpForm({
        fullName: '',
        businessName: '',
        industry: '',
        revenueTier: 'Solo Operator',
        teamSize: 'Solo',
        webOrSocial: '',
        email: '',
        phone: '',
        q1WhoPays: '',
        q2WhyPickYou: '',
        q3FindAndBook: '',
        q4Communication: '',
        q5HowPaid: '',
        q6ToolsAndWork: '',
        q7HelpAndMoney: '',
        q8Goal: '',
      });
    } else {
      setPosForm({
        fullName: '',
        businessName: '',
        email: '',
        oneLineSummary: '',
        q1CoreFocus: '',
        q2CommodityTrap: '',
        q3BuyerProfiles: [{ whoWritesCheck: '', trigger: '', whyHighProfit: '' }],
        q4PainsSelected: [],
        q4PainsOther: '',
        q5DreamState: '',
        q6SignatureStandard: '',
        q7AntiAvatarSelected: [],
        q7AntiAvatarOther: '',
      });
    }
  };

  const updateBuyer = (index: number, field: keyof IdealBuyerProfile, value: string) => {
    setPosForm((prev) => ({
      ...prev,
      q3BuyerProfiles: prev.q3BuyerProfiles.map((b, i) =>
        i === index ? { ...b, [field]: value } : b
      ),
    }));
  };

  const togglePosChecklist = (field: 'q4PainsSelected' | 'q7AntiAvatarSelected', option: string) => {
    setPosForm((prev) => {
      const curr = prev[field];
      const next = curr.includes(option)
        ? curr.filter((x) => x !== option)
        : curr.length < 10
        ? [...curr, option]
        : curr;
      return { ...prev, [field]: next };
    });
  };

  const handleRunAutomatedDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedDocId(null);
    setIsGenerating(true);

    try {
      if (activeTool === 'launchpad') {
        if (!lpForm.fullName.trim() || !lpForm.businessName.trim() || !lpForm.q1WhoPays.trim()) {
          throw new Error(
            isEs
              ? 'Completa al menos tu nombre, negocio y las preguntas principales (o carga un ejemplo arriba).'
              : 'Enter your name, business name, and questionnaire answers (or click a sample persona above).'
          );
        }

        let createdSubId: string | null = null;
        const ensureMin = (val: string | undefined, min: number, fallback: string, max: number) => {
          const trimmed = (val || '').trim();
          return (trimmed.length >= min ? trimmed : fallback).slice(0, max);
        };
        const lpEmailRaw = (lpForm.email || '').trim();
        const safeLpEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lpEmailRaw)
          ? lpEmailRaw.slice(0, 160)
          : 'owner-test@sortedventures.local';

        if (saveToDb) {
          const submissionId = generateSafeId('diag');
          const path = `diagnosticSubmissions/${submissionId}`;
          try {
            await setDoc(doc(db, 'diagnosticSubmissions', submissionId), {
              fullName: ensureMin(lpForm.fullName, 2, 'Test Operator', 120),
              businessName: ensureMin(lpForm.businessName, 1, 'Sorted Ventures Test', 140),
              industry: ensureMin(lpForm.industry, 2, 'Independent Service', 120),
              revenueTier: lpForm.revenueTier,
              teamSize: lpForm.teamSize,
              webOrSocial: (lpForm.webOrSocial || '').trim().slice(0, 200),
              referralSource: 'Search / Direct',
              email: safeLpEmail,
              phone: ensureMin(lpForm.phone, 7, '555-000-0000', 40),
              preferredCallWindow: 'Flexible — Text Me Options',
              q1WhoPays: ensureMin(lpForm.q1WhoPays, 5, 'Local clients booking service.', 2000),
              q2WhyPickYou: ensureMin(lpForm.q2WhyPickYou, 5, 'Craft quality and reliability.', 2000),
              q3FindAndBook: ensureMin(lpForm.q3FindAndBook, 5, 'Referrals and social media.', 2000),
              q4Communication: ensureMin(lpForm.q4Communication, 5, 'Text and email updates.', 2000),
              q5HowPaid: ensureMin(lpForm.q5HowPaid, 5, 'Direct invoicing and card.', 2000),
              q6ToolsAndWork: ensureMin(lpForm.q6ToolsAndWork, 5, 'Field gear and admin tracking.', 2000),
              q7HelpAndMoney: ensureMin(lpForm.q7HelpAndMoney, 5, 'Solo or small helper crew.', 2000),
              q8Goal: ensureMin(lpForm.q8Goal, 5, 'Higher margin and structured systems.', 2000),
              status: 'New' as const,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            createdSubId = submissionId;
            setSavedDocId(submissionId);
          } catch (fsErr) {
            handleFirestoreError(fsErr, OperationType.CREATE, path);
          }
        }

        const res = await generateAutomatedDeliverable('launchpad', lang, lpForm);
        setGeneratedResult(res);

        if (saveToDb && createdSubId) {
          const deliverableId = generateSafeId('deliv');
          try {
            await setDoc(doc(db, 'deliverables', deliverableId), {
              submissionId: createdSubId,
              kind: 'launchpad' as const,
              lang: res.lang,
              businessName: ensureMin(lpForm.businessName, 1, 'Sorted Ventures Test', 140),
              fullName: ensureMin(lpForm.fullName, 2, 'Test Operator', 120),
              email: safeLpEmail,
              deliverable: res.deliverable as unknown as Record<string, unknown>,
              status: 'draft' as const,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (delivErr) {
            try {
              handleFirestoreError(delivErr, OperationType.CREATE, `deliverables/${deliverableId}`);
            } catch {
              // Non-blocking
            }
          }
        }
      } else {
        if (!posForm.fullName.trim() || !posForm.businessName.trim() || !posForm.q1CoreFocus.trim()) {
          throw new Error(
            isEs
              ? 'Completa nombre, negocio y tu enfoque principal (o carga un ejemplo arriba).'
              : 'Enter your name, business name, and core focus (or click a sample persona above).'
          );
        }

        let createdIntakeId: string | null = null;
        const ensureMin = (val: string | undefined, min: number, fallback: string, max: number) => {
          const trimmed = (val || '').trim();
          return (trimmed.length >= min ? trimmed : fallback).slice(0, max);
        };
        const posEmailRaw = (posForm.email || '').trim();
        const safePosEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(posEmailRaw)
          ? posEmailRaw.slice(0, 160)
          : 'owner-test@sortedventures.local';

        if (saveToDb) {
          const intakeId = generateSafeId('pos01');
          const path = `step1Intakes/${intakeId}`;
          const rawBuyers =
            posForm.q3BuyerProfiles.length > 0
              ? posForm.q3BuyerProfiles.slice(0, 3)
              : [{ whoWritesCheck: '', trigger: '', whyHighProfit: '' }];
          const safeBuyers = rawBuyers.map((b) => ({
            whoWritesCheck: ensureMin(b.whoWritesCheck, 2, 'Ideal local buyer', 300),
            trigger: ensureMin(b.trigger, 2, 'Immediate service need', 500),
            whyHighProfit: ensureMin(b.whyHighProfit, 2, 'Values quality over cheap price', 500),
          }));

          try {
            await setDoc(doc(db, 'step1Intakes', intakeId), {
              fullName: ensureMin(posForm.fullName, 2, 'Test Operator', 120),
              businessName: ensureMin(posForm.businessName, 1, 'Sorted Ventures Test', 140),
              email: safePosEmail,
              oneLineSummary: ensureMin(posForm.oneLineSummary, 5, 'Independent specialist service', 300),
              q1CoreFocus: ensureMin(posForm.q1CoreFocus, 5, 'Core high-margin specialist service', 2000),
              q2CommodityTrap: ensureMin(posForm.q2CommodityTrap, 5, 'Low-margin small jobs', 2000),
              q3BuyerProfiles: safeBuyers,
              q4PainsSelected: posForm.q4PainsSelected.slice(0, 10),
              q4PainsOther: (posForm.q4PainsOther || '').trim().slice(0, 1000),
              q5DreamState: ensureMin(posForm.q5DreamState, 5, 'Stress-free turnkey execution', 2000),
              q6SignatureStandard: ensureMin(posForm.q6SignatureStandard, 5, 'Written quality standard', 2000),
              q7AntiAvatarSelected: posForm.q7AntiAvatarSelected.slice(0, 10),
              q7AntiAvatarOther: (posForm.q7AntiAvatarOther || '').trim().slice(0, 1000),
              status: 'New' as const,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            createdIntakeId = intakeId;
            setSavedDocId(intakeId);
          } catch (fsErr) {
            handleFirestoreError(fsErr, OperationType.CREATE, path);
          }
        }

        const res = await generateAutomatedDeliverable('positioning', lang, posForm);
        setGeneratedResult(res);

        if (saveToDb && createdIntakeId) {
          const deliverableId = generateSafeId('deliv');
          try {
            await setDoc(doc(db, 'deliverables', deliverableId), {
              submissionId: createdIntakeId,
              kind: 'positioning' as const,
              lang: res.lang,
              businessName: ensureMin(posForm.businessName, 1, 'Sorted Ventures Test', 140),
              fullName: ensureMin(posForm.fullName, 2, 'Test Operator', 120),
              email: safePosEmail,
              deliverable: res.deliverable as unknown as Record<string, unknown>,
              status: 'draft' as const,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (delivErr) {
            try {
              handleFirestoreError(delivErr, OperationType.CREATE, `deliverables/${deliverableId}`);
            } catch {
              // Non-blocking
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error while generating deliverable.');
    } finally {
      setIsGenerating(false);
    }
  };

  const activeMeta =
    activeTool === 'launchpad'
      ? {
          fullName: lpForm.fullName || 'Operator',
          businessName: lpForm.businessName || 'Sorted Ventures Client',
          email: lpForm.email,
        }
      : {
          fullName: posForm.fullName || 'Operator',
          businessName: posForm.businessName || 'Sorted Ventures Client',
          email: posForm.email,
        };

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#2B2F36] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF8F4] border-b border-[#2B2F36] no-print">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <KamonMark className="w-5 h-5 text-[#2B2F36] shrink-0" />
            <span className="font-display font-extrabold tracking-[0.06em] text-sm whitespace-nowrap">
              SORTED VENTURES
            </span>
            <span className="text-[#D4CFC4] hidden sm:inline">·</span>
            <span className="font-mono text-xs text-[#C85A28] hidden sm:inline truncate">
              {isEs ? 'Laboratorio Gratuito de Pruebas' : 'Free Owner Test Sandbox'}
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <LanguageToggle />
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden sm:inline-flex items-center px-3 py-1.5 border border-[#D4CFC4] font-mono text-xs text-[#2B2F36] hover:border-[#2B2F36] whitespace-nowrap"
            >
              {isEs ? 'Admin Operador' : 'Operator Admin'}
            </button>
            <button
              type="button"
              onClick={onReturnHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A606B] hover:text-[#2B2F36] whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {isEs ? 'Sitio Principal' : 'Main Site'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 sm:py-10 space-y-8">
        {/* Intro & Feature Quick-Launch Strip */}
        <div className="no-print space-y-5 border-b border-[#2B2F36] pb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="font-mono text-xs text-[#C85A28]">
                {isEs
                  ? 'Acceso Gratuito Completo · Sin Cobro de $195'
                  : 'Full Free Owner Access · Zero $195 Payment Gate'}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#2B2F36]">
                {isEs
                  ? 'Prueba Cuestionarios y Entregables Automatizados al Instante.'
                  : 'Test Questionnaires & Automated Customer Deliverables Instantly.'}
              </h1>
              <p className="text-sm text-[#5A606B] leading-relaxed">
                {isEs
                  ? 'Carga un negocio de ejemplo en 1 clic o escribe tus propias respuestas para generar, imprimir en PDF, descargar o enviar por correo la Hoja de Ruta Launchpad y la Carta de 01. Posicionamiento.'
                  : 'Load a sample business in 1 click or type your own answers below to automatically generate, print to PDF, download, or email a finished Launchpad Roadmap or 01. Positioning Charter.'}
              </p>
            </div>

            {/* Quick-Launch Every App Surface */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenLaunchpadModal}
                className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
              >
                {isEs ? 'Probar Modal Launchpad' : 'Open Launchpad Modal'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenPositioningPage({
                    name: lpForm.fullName,
                    business: lpForm.businessName,
                    email: lpForm.email,
                  })
                }
                className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
              >
                {isEs ? '01. Posicionamiento' : '01. Positioning'}
              </button>
              {onOpenMenuPage && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenMenuPage({
                      name: lpForm.fullName,
                      business: lpForm.businessName,
                      email: lpForm.email,
                    })
                  }
                  className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
                >
                  {isEs ? '02. Menú' : '02. Menu'}
                </button>
              )}
              {onOpenJourneyPage && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenJourneyPage({
                      name: lpForm.fullName,
                      business: lpForm.businessName,
                      email: lpForm.email,
                    })
                  }
                  className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
                >
                  {isEs ? '03. Recorrido' : '03. Journey'}
                </button>
              )}
              {onOpenSystemsPage && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenSystemsPage({
                      name: lpForm.fullName,
                      business: lpForm.businessName,
                      email: lpForm.email,
                    })
                  }
                  className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
                >
                  {isEs ? '04. Sistemas' : '04. Systems'}
                </button>
              )}
              {onOpenPricingPage && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenPricingPage({
                      name: lpForm.fullName,
                      business: lpForm.businessName,
                      email: lpForm.email,
                    })
                  }
                  className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
                >
                  {isEs ? '05. Precios' : '05. Pricing'}
                </button>
              )}
              {onOpenConnectingPage && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenConnectingPage({
                      name: lpForm.fullName,
                      business: lpForm.businessName,
                      email: lpForm.email,
                    })
                  }
                  className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
                >
                  {isEs ? '06. Conexión' : '06. Connecting'}
                </button>
              )}
              {onOpenProtectionPage && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenProtectionPage({
                      name: lpForm.fullName,
                      business: lpForm.businessName,
                      email: lpForm.email,
                    })
                  }
                  className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
                >
                  {isEs ? '07. Protección' : '07. Protection'}
                </button>
              )}
              {onOpenScorecardPage && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenScorecardPage({
                      name: lpForm.fullName,
                      business: lpForm.businessName,
                      email: lpForm.email,
                    })
                  }
                  className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
                >
                  {isEs ? '08. Tablero' : '08. Scorecard'}
                </button>
              )}
              {onOpenHorizonPage && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenHorizonPage({
                      name: lpForm.fullName,
                      business: lpForm.businessName,
                      email: lpForm.email,
                    })
                  }
                  className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
                >
                  {isEs ? 'Horizonte' : 'Horizon'}
                </button>
              )}
              <button
                type="button"
                onClick={onOpenPartnerModal}
                className="px-3 py-2 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-xs text-[#2B2F36] whitespace-nowrap"
              >
                {isEs ? 'Probar Modal Aliados' : 'Open Partner Modal'}
              </button>
            </div>
          </div>

          {/* Tool Selector + Sample Persona Loader + Save Mode */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2">
            {/* Switch Between Launchpad & 01. Positioning Questionnaires */}
            <div className="inline-flex items-center p-1 bg-[#E8E3D8] border border-[#D4CFC4] self-start">
              <button
                type="button"
                onClick={() => {
                  setActiveTool('launchpad');
                  setGeneratedResult(null);
                  setError(null);
                }}
                className={`px-4 py-2 font-mono text-xs transition-colors whitespace-nowrap ${
                  activeTool === 'launchpad'
                    ? 'bg-[#2B2F36] text-[#F4F1EA]'
                    : 'text-[#2B2F36] hover:bg-[#FAF8F4]'
                }`}
              >
                {isEs ? '1. Cuestionario Launchpad (8P)' : '1. Launchpad Questionnaire (8Q)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTool('positioning');
                  setGeneratedResult(null);
                  setError(null);
                }}
                className={`px-4 py-2 font-mono text-xs transition-colors whitespace-nowrap ${
                  activeTool === 'positioning'
                    ? 'bg-[#C85A28] text-[#FAF8F4]'
                    : 'text-[#2B2F36] hover:bg-[#FAF8F4]'
                }`}
              >
                {isEs ? '2. 01. Posicionamiento (7P)' : '2. 01. Positioning Intake (7Q)'}
              </button>
            </div>

            {/* 1-Click Sample Fill Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] text-[#5A606B] mr-1">
                {isEs ? 'Autollenar ejemplo:' : '1-Click Sample Fill:'}
              </span>
              {SAMPLE_PERSONAS.map((persona) => (
                <button
                  key={persona.key}
                  type="button"
                  onClick={() => loadPersona(persona)}
                  className="px-2.5 py-1.5 bg-[#FAF8F4] border border-[#D4CFC4] hover:border-[#2B2F36] font-mono text-[11px] text-[#2B2F36] transition-colors whitespace-nowrap"
                >
                  {isEs ? persona.labelEs : persona.labelEn}
                </button>
              ))}
              <button
                type="button"
                onClick={clearCurrentForm}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-mono text-[11px] text-[#5A606B] hover:text-[#C85A28] whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                {isEs ? 'Limpiar' : 'Clear'}
              </button>
            </div>
          </div>
        </div>

        {/* Main 2-Column Interactive Workspace: Direct Questionnaire (Left) + Automated Deliverable Output (Right) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* LEFT: Embedded Questionnaire */}
          <form
            onSubmit={handleRunAutomatedDeliverable}
            className="xl:col-span-5 bg-[#FAF8F4] border border-[#2B2F36] p-6 space-y-5 no-print"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#D4CFC4]">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#C85A28]">
                  {activeTool === 'launchpad'
                    ? isEs
                      ? 'Entrada Directa · Launchpad'
                      : 'Direct Intake · Launchpad'
                    : isEs
                    ? 'Entrada Directa · Bloque 1: Identidad'
                    : 'Direct Intake · Block 1: Identity'}
                </p>
                <h2 className="font-display text-lg font-bold text-[#2B2F36]">
                  {activeTool === 'launchpad'
                    ? isEs
                      ? 'Cuestionario Launchpad'
                      : 'Launchpad Questionnaire'
                    : isEs
                    ? '01. Posicionamiento'
                    : '01. Positioning Questionnaire'}
                </h2>
              </div>

              <label className="inline-flex items-center gap-2 font-mono text-[11px] text-[#5A606B] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={saveToDb}
                  onChange={(e) => setSaveToDb(e.target.checked)}
                  className="accent-[#C85A28]"
                />
                <Database className="w-3.5 h-3.5" />
                <span>{isEs ? 'Guardar en Firestore' : 'Also Save to DB'}</span>
              </label>
            </div>

            {activeTool === 'launchpad' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                      {isEs ? 'Nombre Completo' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      value={lpForm.fullName}
                      onChange={(e) => setLpForm((p) => ({ ...p, fullName: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                      {isEs ? 'Nombre del Negocio' : 'Business Name'}
                    </label>
                    <input
                      type="text"
                      value={lpForm.businessName}
                      onChange={(e) => setLpForm((p) => ({ ...p, businessName: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                      {isEs ? 'Servicio / Industria' : 'Service / Industry'}
                    </label>
                    <input
                      type="text"
                      value={lpForm.industry}
                      onChange={(e) => setLpForm((p) => ({ ...p, industry: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                      {isEs ? 'Correo del Cliente' : 'Client Email'}
                    </label>
                    <input
                      type="email"
                      value={lpForm.email || ''}
                      onChange={(e) => setLpForm((p) => ({ ...p, email: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none"
                    />
                  </div>
                </div>

                {content.launchpadQuestions.map((q) => (
                  <div key={q.key}>
                    <label className="block font-mono text-[11px] text-[#C85A28] mb-0.5">
                      {q.number} · {q.title}
                    </label>
                    <textarea
                      rows={2}
                      value={lpForm[q.key]}
                      onChange={(e) => setLpForm((p) => ({ ...p, [q.key]: e.target.value }))}
                      placeholder={q.placeholder}
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none resize-y leading-relaxed"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                      {isEs ? 'Nombre Completo' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      value={posForm.fullName}
                      onChange={(e) => setPosForm((p) => ({ ...p, fullName: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                      {isEs ? 'Nombre del Negocio' : 'Business Name'}
                    </label>
                    <input
                      type="text"
                      value={posForm.businessName}
                      onChange={(e) => setPosForm((p) => ({ ...p, businessName: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#2B2F36] mb-1">
                      {isEs ? 'Resumen en 1 Frase' : '1-Sentence Business Description'}
                    </label>
                    <input
                      type="text"
                      value={posForm.oneLineSummary}
                      onChange={(e) => setPosForm((p) => ({ ...p, oneLineSummary: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[#C85A28] mb-0.5">
                    {isEs ? 'P1 · Enfoque Principal' : 'Q1 · Core Focus'}
                  </label>
                  <textarea
                    rows={2}
                    value={posForm.q1CoreFocus}
                    onChange={(e) => setPosForm((p) => ({ ...p, q1CoreFocus: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none resize-y"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[#C85A28] mb-0.5">
                    {isEs ? 'P2 · Trampa de Bajo Margen' : 'Q2 · Commodity Trap'}
                  </label>
                  <textarea
                    rows={2}
                    value={posForm.q2CommodityTrap}
                    onChange={(e) => setPosForm((p) => ({ ...p, q2CommodityTrap: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none resize-y"
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#C85A28]">
                      {isEs ? 'P3 · Clientes Ideales' : 'Q3 · Ideal Buyer Profiles'}
                    </span>
                    {posForm.q3BuyerProfiles.length < 3 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPosForm((p) => ({
                            ...p,
                            q3BuyerProfiles: [
                              ...p.q3BuyerProfiles,
                              { whoWritesCheck: '', trigger: '', whyHighProfit: '' },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[#2B2F36] hover:text-[#C85A28]"
                      >
                        <Plus className="w-3 h-3" />
                        {isEs ? 'Agregar' : 'Add'}
                      </button>
                    )}
                  </div>
                  {posForm.q3BuyerProfiles.map((b, idx) => (
                    <div key={idx} className="p-3 bg-[#F4F1EA] border border-[#D4CFC4] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-[#5A606B]">
                          {isEs ? `Cliente 0${idx + 1}` : `Buyer 0${idx + 1}`}
                        </span>
                        {posForm.q3BuyerProfiles.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setPosForm((p) => ({
                                ...p,
                                q3BuyerProfiles: p.q3BuyerProfiles.filter((_, i) => i !== idx),
                              }))
                            }
                            className="text-[#5A606B] hover:text-[#C85A28]"
                            aria-label="Remove buyer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={b.whoWritesCheck}
                        onChange={(e) => updateBuyer(idx, 'whoWritesCheck', e.target.value)}
                        placeholder={isEs ? '¿Quién firma el cheque?' : 'Who writes the check?'}
                        className="w-full px-2.5 py-1.5 bg-[#FAF8F4] border border-[#D4CFC4] text-xs outline-none"
                      />
                      <input
                        type="text"
                        value={b.trigger}
                        onChange={(e) => updateBuyer(idx, 'trigger', e.target.value)}
                        placeholder={isEs ? 'Detonante de compra' : 'Hiring trigger'}
                        className="w-full px-2.5 py-1.5 bg-[#FAF8F4] border border-[#D4CFC4] text-xs outline-none"
                      />
                      <input
                        type="text"
                        value={b.whyHighProfit}
                        onChange={(e) => updateBuyer(idx, 'whyHighProfit', e.target.value)}
                        placeholder={isEs ? 'Por qué es rentable y bajo estrés' : 'Why high-profit & low-stress'}
                        className="w-full px-2.5 py-1.5 bg-[#FAF8F4] border border-[#D4CFC4] text-xs outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <span className="block font-mono text-[11px] text-[#C85A28] mb-1.5">
                    {isEs ? 'P4 · Miedos del Cliente' : 'Q4 · Customer Pains'}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {content.positioningPains.map((pain) => {
                      const active = posForm.q4PainsSelected.includes(pain);
                      return (
                        <button
                          key={pain}
                          type="button"
                          onClick={() => togglePosChecklist('q4PainsSelected', pain)}
                          className={`px-2.5 py-1.5 text-left text-[11px] border flex items-center gap-2 ${
                            active
                              ? 'bg-[#2B2F36] text-[#F4F1EA] border-[#2B2F36]'
                              : 'bg-[#F4F1EA] text-[#2B2F36] border-[#D4CFC4]'
                          }`}
                        >
                          <span className="font-mono shrink-0">{active ? '✓' : '·'}</span>
                          <span className="truncate">{pain}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[#C85A28] mb-0.5">
                    {isEs ? 'P5 · Resultado 10/10' : 'Q5 · 10/10 Dream State'}
                  </label>
                  <textarea
                    rows={2}
                    value={posForm.q5DreamState}
                    onChange={(e) => setPosForm((p) => ({ ...p, q5DreamState: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none resize-y"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[#C85A28] mb-0.5">
                    {isEs ? 'P6 · Estándar Firma Innegociable' : 'Q6 · Non-Negotiable Signature Standard'}
                  </label>
                  <textarea
                    rows={2}
                    value={posForm.q6SignatureStandard}
                    onChange={(e) =>
                      setPosForm((p) => ({ ...p, q6SignatureStandard: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-[#F4F1EA] border border-[#D4CFC4] focus:border-[#2B2F36] text-xs outline-none resize-y"
                  />
                </div>

                <div>
                  <span className="block font-mono text-[11px] text-[#C85A28] mb-1.5">
                    {isEs ? 'P7 · Banderas Rojas Anti-Avatar' : 'Q7 · Anti-Avatar Red Flags'}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {content.positioningAntiAvatarFlags.map((flag) => {
                      const active = posForm.q7AntiAvatarSelected.includes(flag);
                      return (
                        <button
                          key={flag}
                          type="button"
                          onClick={() => togglePosChecklist('q7AntiAvatarSelected', flag)}
                          className={`px-2.5 py-1.5 text-left text-[11px] border flex items-center gap-2 ${
                            active
                              ? 'bg-[#C85A28] text-[#FAF8F4] border-[#C85A28]'
                              : 'bg-[#F4F1EA] text-[#2B2F36] border-[#D4CFC4]'
                          }`}
                        >
                          <span className="font-mono shrink-0">{active ? '✓' : '·'}</span>
                          <span className="truncate">{flag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 border border-[#C85A28] bg-[#C85A28]/10 text-xs text-[#2B2F36]">
                {error}
              </div>
            )}

            {savedDocId && (
              <div className="flex items-center gap-2 p-3 bg-[#E8E3D8] border border-[#2B2F36] font-mono text-[11px] text-[#2B2F36]">
                <Check className="w-3.5 h-3.5 text-[#C85A28] shrink-0" />
                <span>
                  {isEs
                    ? `Guardado en Firestore (${savedDocId}) — visible en Admin Operador`
                    : `Saved to Firestore (${savedDocId}) — visible in Operator Admin`}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#C85A28] text-[#FAF8F4] text-sm font-semibold hover:bg-[#AF4C1F] disabled:opacity-60 transition-colors"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {isEs
                      ? 'Generando Entregable Automatizado...'
                      : 'Generating Automated Deliverable...'}
                  </span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>
                    {activeTool === 'launchpad'
                      ? isEs
                        ? 'Generar Hoja de Ruta Launchpad (Gratis)'
                        : 'Generate Launchpad Roadmap (Free)'
                      : isEs
                      ? 'Generar Carta 01. Posicionamiento (Gratis)'
                      : 'Generate 01. Positioning Charter (Free)'}
                  </span>
                </>
              )}
            </button>
          </form>

          {/* RIGHT: Live Automated Deliverable Preview & Export */}
          <div className="xl:col-span-7 space-y-4">
            {generatedResult ? (
              <>
                <DeliverableViewer
                  result={generatedResult}
                  meta={activeMeta}
                  defaultShowQa={true}
                />

                {generatedResult.kind === 'launchpad' && (
                  <div className="no-print p-4 bg-[#FAF8F4] border border-[#D4CFC4] flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#5A606B]">
                      {isEs
                        ? '¿Listo para probar el siguiente bloque? Pasa directo a 01. Posicionamiento con estos mismos datos.'
                        : 'Ready to test the next step? Jump straight into 01. Positioning with these client details.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTool('positioning');
                        setGeneratedResult(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2B2F36] text-[#F4F1EA] font-mono text-xs hover:bg-[#1e2126] whitespace-nowrap"
                    >
                      <span>{isEs ? 'Continuar a 01. Posicionamiento' : 'Continue to 01. Positioning'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-[#FAF8F4] border border-[#D4CFC4] p-8 sm:p-12 text-center space-y-4 no-print">
                <p className="font-mono text-xs text-[#C85A28]">
                  {isEs ? 'Salida Automatizada del Cliente' : 'Automated Customer Deliverable Output'}
                </p>
                <h3 className="font-display text-xl font-bold text-[#2B2F36]">
                  {activeTool === 'launchpad'
                    ? isEs
                      ? 'Tu Hoja de Ruta Diagnóstica de 1 Página Aparecerá Aquí'
                      : 'Your Finished 1-Page Launchpad Roadmap Appears Here'
                    : isEs
                    ? 'Tu Carta de 01. Posicionamiento + Lista Anti-Avatar Aparecerá Aquí'
                    : 'Your Finished 01. Positioning Charter & Anti-Avatar Checklist Appears Here'}
                </h3>
                <p className="text-sm text-[#5A606B] max-w-md mx-auto leading-relaxed">
                  {isEs
                    ? 'Haz clic en el botón naranja a la izquierda para transformar las respuestas del cuestionario en un entregable listo para imprimir en PDF, descargar o enviar directo al correo del cliente.'
                    : 'Click the orange generate button on the left to automatically turn the questionnaire answers into a finished operational sheet ready to print to PDF, download, or email directly to the customer.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
