import { positioningAnswers, type Workbook } from './positioning';
import type { PositioningInputPayload } from './deliverables';

// This local worksheet reflects the person's own words and open questions.
// It never calls a provider, infers margins or writes to an intake collection.
export function practiceWorkbook(input: PositioningInputPayload, es: boolean): Workbook {
  const t = (en:string,sp:string) => es ? sp : en;
  const a = positioningAnswers(input);
  const check = t('To check','Por confirmar');
  const standard = a.Q6.split(/\n(?:Evidence checked by owner|Evidencia revisada por el dueño) · /)[0];
  const questions = es ? [
    ['¿Qué trabajo necesitas?', 'Coincide con el servicio', 'Alcance incompleto', 'Trabajo excluido', 'Confirma el alcance'],
    ['¿Qué te lleva a buscar ayuda ahora?', 'Objetivo claro', 'Prioridad incierta', 'Plazo inviable', 'Confirma fechas'],
    ['¿Quién autoriza el trabajo?', 'Responsable identificado', 'Falta el contacto', 'No hay autorización', 'Pide confirmación'],
    ['¿Cómo comprobarás el resultado?', 'Criterio acordado', 'Expectativas vagas', 'Garantía fuera del alcance', 'Acuerda una revisión'],
    ['¿Cómo aprobaremos los cambios?', 'Proceso acordado', 'Condiciones pendientes', 'Se exige trabajo sin aprobar', 'Documenta el acuerdo'],
  ] : [
    ['What work do you need?', 'Matches our service', 'Missing scope', 'Excluded work', 'Confirm the scope'],
    ['What prompted your inquiry now?', 'Clear objective', 'Unclear priorities', 'Impossible date', 'Check timing'],
    ['Who can approve the work?', 'Named approver', 'Missing contact', 'No authorization', 'Request confirmation'],
    ['How will you check the result?', 'Agreed standard', 'Vague expectations', 'Unsupported guarantee', 'Agree on a check'],
    ['How will changes be approved?', 'Agreed process', 'Terms open', 'Unapproved work required', 'Document the agreement'],
  ];
  return {
    focus:t('Review your preferred direction against the work you do today.', 'Compara tu dirección preferida con el trabajo que haces hoy.'),
    current:a.current,vision:a.Q1,sources:a.Q3,experience:a.Q6,scopeAnswer:a.Q2,screeningAnswer:a.Q7,
    buyers:a.Q3.map(b=>({
      sourceId:b.sourceId,name:b.payer, reason:b.fit, requester:check, approver:check, user:check, evaluator:check,
      revenue:check,margin:check,reliability:check,difficulty:check,repeat:check,preference:b.fit,
      objective:a.Q5,task:a.Q4.split(/\n(?:Alternatives considered|Otras opciones) · /)[0],worry:a.Q4,cost:check,outcome:a.Q5,solution:a.current,
      needSource:'Q5',needQuote:a.Q5.slice(0,120),verify:t('Which part of this result matters most?','¿Qué parte de este resultado importa más?'),
      message:t('When you need help with ','Cuando necesitas ayuda con ')+b.trigger.split(/\n(?:Other roles|Otros roles) · /)[0]+' — '+a.current,
    })),
    alternatives:{
      competitor:t('Compare availability and approach.','Compara disponibilidad y método.'),
      budget:t('Compare scope at the lower price.','Compara el alcance al precio menor.'),
      internal:t('Does the team have capacity?','¿Tiene capacidad el equipo?'),
      diy:t('What time or skill is required?','¿Qué tiempo o habilidad se necesita?'),
      delay:t('What changes if they wait?','¿Qué cambia si esperan?'),
      inaction:t('What happens if nothing changes?','¿Qué sucede si todo sigue igual?'),
    },
    difference:{action:standard,value:a.Q5,routine:check,proof:check,quote:standard.slice(0,120)},
    messages:{sentence:a.current,introduction:a.current+' · '+standard,headline:a.current,
      paragraph:standard,social:a.current,referral:t('Do you know anyone looking for this service? ','¿Conoces a alguien que busque este servicio? ')+a.current},
    scope:{standard:[a.current],extra:[],review:[a.Q2,a.Q7],specialist:[],excluded:[]},
    screening:questions.map(([question,fit,clarify,stop,action])=>({question,fit,clarify,stop,action})),
    authority:t('The owner reviews exceptions and confirms exclusions.','El dueño revisa excepciones y confirma exclusiones.'),
    scripts:{
      open:t('What would you like to get done?','¿Qué te gustaría resolver?'),
      accept:t('We can prepare an estimate. Can we review the details?','Podemos cotizar. ¿Revisamos los detalles?'),
      clarify:t('What else should the quote cover?','¿Qué más debe incluir la cotización?'),
      escalate:t('Let me confirm that with the owner first.','Déjame confirmarlo con el dueño.'),
      decline:t('Thank you for asking. That falls outside the work we offer.','Gracias por consultar. Ese trabajo queda fuera de nuestros servicios.'),
    },
    validation:t('Check whether the primary buyer asks for the result in Q5.','Comprueba si el cliente principal busca el resultado de P5.'),
  };
}
