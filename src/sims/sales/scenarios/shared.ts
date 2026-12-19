import type { WhyCollegeLink } from '@/contracts';
import type { PersonaId, Pipeline, Stage } from '../types';
import { event } from '../events';

export const intro = (brief: string) => ({ role: 'Junior sales rep', company: 'Dukaan Khata', brief });

export const pipeline = (ramesh: Stage, farida: Stage, vikram: Stage): Pipeline => ({ ramesh, farida, vikram });

export const whyCollege: WhyCollegeLink[] = [
  { skill: 'communication', subject: 'Business Communication', where: 'BBA / B.Com, Year 1', note: 'Short messages and clear calls are what this subject trains.' },
  { skill: 'writing', subject: 'Business Communication', where: 'BBA / B.Com, Year 1', note: 'You learn to write for a busy reader, like a shop owner.' },
  { skill: 'empathy', subject: 'Consumer Behaviour', where: 'BBA Year 2; MBA', note: 'Why people buy, and what worries them before they do.' },
  { skill: 'listening', subject: 'Organisational Behaviour', where: 'BBA Year 2; MBA', note: 'How people think and talk at work.' },
  { skill: 'persuasion', subject: 'Sales and Distribution Management', where: 'BBA Year 3; MBA Marketing', note: 'How to move from a doubt to a fair yes.' },
  { skill: 'objection-handling', subject: 'Sales and Distribution Management', where: 'BBA Year 3; MBA Marketing', note: 'The “why should I switch?” moment, studied properly.' },
  { skill: 'product-knowledge', subject: 'Marketing Management', where: 'BBA Year 2', note: 'Matching what a product does to what a customer needs.' },
  { skill: 'pipeline', subject: 'Sales Management; Business Statistics', where: 'BBA Years 1–3', note: 'Tracking targets and what the numbers say.' },
];
export const why = (...skills: string[]) => whyCollege.filter((w) => skills.includes(w.skill));

const callSetup: Record<PersonaId, { goal: string; plan: string[]; skills: string[]; hints: string[] }> = {
  ramesh: {
    goal: 'Find 2 problems, then book a 15-minute demo',
    plan: ['Introduce yourself', 'Ask about his day', 'Ask about record-keeping and stock'],
    skills: ['listening', 'questioning', 'communication'],
    hints: [
      'Start with your name, your company and one line on why you are calling.',
      'Ask questions that start with “how”. They get longer answers than yes/no questions.',
      'He says he has no time. Tell him exactly how little time it takes, and who can help him.',
    ],
  },
  farida: {
    goal: 'Find 2 problems, then book a 15-minute demo',
    plan: ['Introduce yourself', 'Ask what worries her about apps', 'Ask how she checks medicines'],
    skills: ['listening', 'questioning', 'communication'],
    hints: ['Be exact. She dislikes vague answers.', 'If you don’t know something, say you will find out.'],
  },
  vikram: {
    goal: 'Understand his current software, then start a free trial',
    plan: ['Introduce yourself', 'Ask what he pays and how his staff find it', 'Offer a small, safe trial'],
    skills: ['objection-handling', 'persuasion'],
    hints: [
      'Don’t attack the software he uses. Ask about it.',
      'Two areas matter to him: what it costs and how his staff manage with it.',
      'Make switching feel small: one counter, side by side, free.',
    ],
  },
};

export const voiceCall = (id: string, personaId: PersonaId, atMinute: number) => {
  const { goal, plan, skills, hints } = callSetup[personaId];
  return event(id, 'voice_call', atMinute, { personaId, goal, plan }, skills, hints);
};

export const crm = (id: string, atMinute: number, payload: { story?: string[]; truth?: Pipeline } = {}) =>
  event(id, 'crm_update', atMinute, payload, ['pipeline'], [
    'Ask yourself: what is the last thing that really happened with this customer?',
    'A reply is not a demo. Move a card only as far as the facts go.',
  ]);

export const outreach = (id: string, atMinute: number) =>
  event(id, 'outreach', atMinute, { personaIds: ['ramesh', 'farida', 'vikram'] }, ['writing', 'personalisation'], [
    'Use one thing you know about the shop. It shows the message is only for them.',
    'Say one benefit, not three.',
    'End with one small question, such as “Can we talk for 5 minutes after 3?”',
  ]);

export const dataQuestion = (id: string, atMinute: number) =>
  event(
    id,
    'prospect_reply',
    atMinute,
    {
      personaId: 'farida',
      message: 'Your app sounds useful. But where is my data stored?',
      question: 'This is an objection: a worry, not a no. What do you send back?',
      options: [
        { text: 'Good question. I will check with my team and send you a clear answer in writing today.', points: 100, feedback: 'Honest and specific. You don’t know yet, so you promised something you can really do.' },
        { text: 'Don’t worry, it is 100% safe!', points: 40, feedback: 'Friendly, but it doesn’t answer her question. Careful customers notice that.' },
        { text: 'Most shops never ask this. Shall I book your demo?', points: 10, feedback: 'This skips her worry and makes her feel silly for asking.' },
      ],
    },
    ['empathy', 'objection-handling'],
    ['What is she really worried about?', 'It is fine not to know. What could you honestly promise?'],
  );
