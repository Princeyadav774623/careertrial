import type { Persona } from '../types';

/** What code can tell from one student line, with no AI involved. */
export interface Signals {
  topics: string[];
  asksAboutThem: boolean;
  openQuestion: boolean;
  broadProblem: boolean;
  introduced: boolean;
  gaveReason: boolean;
  pitching: boolean;
  asksForGoal: boolean;
  answersObjection: boolean;
  rude: boolean;
  empty: boolean;
}

// The product name contains "khata" (ledger). Remove it, or saying hello would unlock Ramesh's secret.
const COMPANY = /\bduk+a+n\s*(khaa?ta|kata)\b|दुकान\s*खाता/gi;

const QUESTION =
  /\?|\b(how|what|when|which|who|where|why|do you|does|did you|are you|is there|have you|tell me|could you (tell|share)|kaise|kya|kitn[aei]|kab|kaun|kahan|kyu+n?|bata(o|iye|yen|iyega)?)\b|कैसे|क्या|कितन|कब|कौन|कहाँ|कहां|क्यों|बताइ|बताओ|बताएँ/i;
const OPEN =
  /\b(how|what|why|which|tell me|describe|kaise|kyu+n|kitn[aei]|bata(o|iye)?)\b|कैसे|क्यों|कितन|बताइ|बताओ|किस तरह|क्या (दिक्कत|परेशानी|समस्या|मुश्किल)/i;
const PROBLEM =
  /\b(problems?|challenges?|difficult(y|ies)?|troubles?|issues?|hardest|headaches?|struggl\w*|takes? (the )?most time|pareshani|dikkat)\b|परेशानी|दिक्कत|समस्या|मुश्किल/i;
const INTRO =
  /\b(my name is|i am|i['’]?m|this is|mera naam|calling from|speaking from|se bol rah[aei])\b|मेरा नाम|बोल रह[ाीे]/i;
const REASON =
  /\b(calling (about|because|to|from)|called to|wanted to (ask|talk|know|understand)|(billing|our|an?|the) app)\b|के बारे में (बात|फ़?ोन|कॉल)|बिलिंग (app|ऐप)|बात करन/i;
const PITCH =
  /\b((our|my|this|the) (app|product|software)|it (can|will|helps)|we (help|offer|have|can)|you (should|can) (buy|use|get|try)|interested in|hamar[aie] app|299)\b|हमार[ाीे] (app|ऐप)|यह (app|ऐप)|२९९/i;
const GOAL =
  /\b(demo|trial|try it|meet(ing)?|visit|show you|come (by|to|over|tomorrow)|fifteen minutes|15[- ]?min(ute)?s?|schedule|appointment|book a)\b|डेमो|ट्रायल|दिखा|मिलने|मिल सकते|पंद्रह मिनट|15 मिनट/i;
const RUDE =
  /\b(stupid|idiot|fool|shut up|dumb|useless|nonsense|bewa?koo?f|pagal|chup)\b|बेवकूफ|पागल|चुप रह|चुप कर|बकवास/i;
const PUSHY =
  /\b(you (have to|must|need to) (buy|take|say yes|sign|pay)|buy (it )?(right )?now|last chance|just buy|sign (up )?(right )?now|don['’]?t waste my time)\b|अभी खरीद|खरीदना (ही )?पड़ेगा/i;

export function readSignals(raw: string, persona: Persona): Signals {
  const text = raw.replace(COMPANY, ' ').trim();
  const isQuestion = QUESTION.test(text);
  const pitching = PITCH.test(text);
  const asksAboutThem = isQuestion && !pitching;
  const topics = asksAboutThem ? persona.facts.filter((f) => f.pattern.test(text)).map((f) => f.id) : [];
  return {
    topics,
    asksAboutThem,
    openQuestion: asksAboutThem && OPEN.test(text),
    broadProblem: asksAboutThem && topics.length === 0 && PROBLEM.test(text),
    introduced: INTRO.test(text),
    gaveReason: raw !== text || REASON.test(text),
    pitching,
    asksForGoal: GOAL.test(text),
    answersObjection: persona.objection.answerPattern.test(text),
    rude: RUDE.test(text) || PUSHY.test(text),
    empty: text.length < 2 && raw.trim().length < 2,
  };
}
