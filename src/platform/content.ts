// Platform-owned copy keyed by career: Level 1 glossary and "future of this job" scenarios.
// A career with no entry here simply skips these cards, so new careers need no platform change.
import type { CareerId, Locale } from '@/src/contracts';

type L<T> = Record<Locale, T>;

export const GLOSSARY: Partial<Record<CareerId, L<{ word: string; meaning: string }[]>>> = {
  swe: {
    en: [
      { word: 'Bug', meaning: 'When the app does something different from what it should.' },
      { word: 'Deploy', meaning: 'Sending your change to the live app that real people use.' },
      { word: 'Production', meaning: 'The live app customers are using right now.' },
      { word: 'Code review', meaning: 'A teammate reads your code before it goes live.' },
    ],
    hi: [
      { word: 'बग (Bug)', meaning: 'जब ऐप वैसा काम न करे जैसा उसे करना चाहिए।' },
      { word: 'डिप्लॉय (Deploy)', meaning: 'अपना बदलाव उस लाइव ऐप में भेजना जिसे लोग इस्तेमाल करते हैं।' },
      { word: 'प्रोडक्शन', meaning: 'वह लाइव ऐप जो ग्राहक अभी इस्तेमाल कर रहे हैं।' },
      { word: 'कोड रिव्यू', meaning: 'लाइव होने से पहले कोई साथी आपका कोड पढ़ता है।' },
    ],
  },
  sales: {
    en: [
      { word: 'Lead', meaning: 'A person or shop that might buy from you.' },
      { word: 'CRM', meaning: 'The app where the sales team tracks every lead and call.' },
      { word: 'Objection', meaning: 'A reason a customer gives for not buying yet.' },
      { word: 'Follow-up', meaning: 'Calling back when you promised to.' },
    ],
    hi: [
      { word: 'लीड (Lead)', meaning: 'कोई व्यक्ति या दुकान जो आपसे खरीद सकती है।' },
      { word: 'CRM', meaning: 'वह ऐप जिसमें सेल्स टीम हर लीड और कॉल का हिसाब रखती है।' },
      { word: 'आपत्ति (Objection)', meaning: 'अभी न खरीदने की वजह जो ग्राहक बताता है।' },
      { word: 'फ़ॉलो-अप', meaning: 'वादे के मुताबिक़ फिर से कॉल करना।' },
    ],
  },
};

export interface FutureScenario {
  label: string;
  text: string;
}

export const FUTURE: Partial<Record<CareerId, L<FutureScenario[]>>> = {
  swe: {
    en: [
      { label: 'Scenario A: AI pair', text: 'AI writes much of the first draft of code. Engineers spend more time deciding what to build, checking AI output and keeping systems safe.' },
      { label: 'Scenario B: More builders', text: 'Many more people build simple apps themselves. Engineers focus on the hard parts: scale, security and reliability.' },
      { label: 'Scenario C: Same core', text: 'Tools change, but the daily work of understanding problems, fixing bugs and working with a team stays much the same.' },
    ],
    hi: [
      { label: 'परिदृश्य A: AI साथी', text: 'कोड का पहला मसौदा ज़्यादातर AI लिखता है। इंजीनियर तय करते हैं कि क्या बनाना है, AI का काम जाँचते हैं और सिस्टम सुरक्षित रखते हैं।' },
      { label: 'परिदृश्य B: ज़्यादा बनाने वाले', text: 'बहुत लोग आसान ऐप ख़ुद बना लेते हैं। इंजीनियर कठिन हिस्सों पर ध्यान देते हैं: स्केल, सुरक्षा और भरोसा।' },
      { label: 'परिदृश्य C: मूल वही', text: 'औज़ार बदलते हैं, पर समस्या समझना, बग ठीक करना और टीम के साथ काम करना लगभग वैसा ही रहता है।' },
    ],
  },
  sales: {
    en: [
      { label: 'Scenario A: AI assistant', text: 'AI finds leads and drafts messages. Salespeople spend more time in real conversations and building trust.' },
      { label: 'Scenario B: Fully online', text: 'Most small shops buy online without calls. Sales roles shift to helping bigger customers and solving problems.' },
      { label: 'Scenario C: Local matters', text: 'In many towns, trust and local language still win deals, so people who listen well stay in demand.' },
    ],
    hi: [
      { label: 'परिदृश्य A: AI सहायक', text: 'AI लीड ढूँढता है और संदेश लिखता है। सेल्स वाले असली बातचीत और भरोसा बनाने में ज़्यादा समय देते हैं।' },
      { label: 'परिदृश्य B: पूरी तरह ऑनलाइन', text: 'ज़्यादातर छोटी दुकानें बिना कॉल के ऑनलाइन खरीदती हैं। सेल्स का काम बड़े ग्राहकों की मदद की ओर जाता है।' },
      { label: 'परिदृश्य C: स्थानीय अहम', text: 'कई शहरों में भरोसा और स्थानीय भाषा ही सौदा जिताते हैं, इसलिए अच्छे से सुनने वालों की माँग बनी रहती है।' },
    ],
  },
};

export const careerAccent = (id: string) => `var(--career-${id}, var(--primary))`;
export const careerSoft = (id: string) => `var(--career-${id}-soft, var(--primary-soft))`;
