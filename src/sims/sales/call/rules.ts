import type { EndReason, HiddenFact, Persona } from '../types';
import type { Signals } from './signals';

/**
 * The rules of the call. Code decides what the customer may reveal and when they may say yes;
 * the model only supplies the words and a few yes/no judgements.
 */
export interface CallState {
  turns: number;
  factsFound: string[];
  openQuestions: number;
  introduced: boolean;
  gaveReason: boolean;
  objectionRaised: boolean;
  objectionAnswered: boolean;
  askedForGoal: boolean;
  rudeCount: number;
  ended: EndReason | null;
}

export const FACTS_NEEDED = 2;

export const initialState: CallState = {
  turns: 0,
  factsFound: [],
  openQuestions: 0,
  introduced: false,
  gaveReason: false,
  objectionRaised: false,
  objectionAnswered: false,
  askedForGoal: false,
  rudeCount: 0,
  ended: null,
};

/** The model's reading of the student's line. Every field is optional evidence, never a command. */
export interface Judgement {
  askedAbout?: string | null;
  answeredObjection?: boolean;
  askedForGoal?: boolean;
  rude?: boolean;
}

export interface TurnPlan {
  newFacts: HiddenFact[];
  raiseObjection: boolean;
  /** 'yes' = agree now, 'if_answered' = agree only if this line answers the objection, 'no' = not yet. */
  agree: 'yes' | 'if_answered' | 'no';
  hangUp: boolean;
  warn: boolean;
}

export function planTurn(state: CallState, signals: Signals, persona: Persona, judgement: Judgement = {}): TurnPlan {
  const rude = signals.rude || !!judgement.rude;
  const rudeCount = state.rudeCount + (rude ? 1 : 0);
  const hangUp = rudeCount >= 2;

  const asked = new Set(signals.topics);
  if (judgement.askedAbout) asked.add(judgement.askedAbout);
  const newFacts = rude ? [] : persona.facts.filter((f) => asked.has(f.id) && !state.factsFound.includes(f.id));

  const found = state.factsFound.length + newFacts.length;
  const askedForGoal = state.askedForGoal || signals.asksForGoal || !!judgement.askedForGoal;
  const raiseObjection =
    !hangUp &&
    !rude &&
    !state.objectionRaised &&
    newFacts.length === 0 &&
    (found >= FACTS_NEEDED || (signals.asksForGoal && found > 0) || state.turns >= 5);

  let agree: TurnPlan['agree'] = 'no';
  if (!rude && found >= FACTS_NEEDED && state.objectionRaised) {
    const answered = state.objectionAnswered || !!judgement.answeredObjection;
    if (answered) agree = askedForGoal ? 'yes' : 'no';
    else agree = 'if_answered';
  }
  return { newFacts, raiseObjection, agree, hangUp, warn: rude && !hangUp };
}

export function applyTurn(
  state: CallState,
  signals: Signals,
  plan: TurnPlan,
  judgement: Judgement,
  agreed: boolean,
): CallState {
  const objectionAnswered = state.objectionAnswered || (state.objectionRaised && !!judgement.answeredObjection);
  const askedForGoal = state.askedForGoal || signals.asksForGoal || !!judgement.askedForGoal;
  const factsFound = [...state.factsFound, ...plan.newFacts.map((f) => f.id)];
  const next: CallState = {
    turns: state.turns + 1,
    factsFound,
    openQuestions: state.openQuestions + (signals.openQuestion ? 1 : 0),
    introduced: state.introduced || signals.introduced,
    gaveReason: state.gaveReason || signals.gaveReason,
    objectionRaised: state.objectionRaised || plan.raiseObjection,
    objectionAnswered,
    askedForGoal,
    rudeCount: state.rudeCount + (plan.warn || plan.hangUp ? 1 : 0),
    ended: null,
  };
  if (plan.hangUp) next.ended = 'customer_hung_up';
  else if (agreed && canAgree(next)) next.ended = 'goal';
  return next;
}

/** The only place a "yes" becomes real. */
export function canAgree(state: CallState): boolean {
  return (
    state.factsFound.length >= FACTS_NEEDED && state.objectionRaised && state.objectionAnswered && state.askedForGoal
  );
}
