import type { Scenario } from '@/contracts';
import { event } from '../events';
import { crm, intro, pipeline, voiceCall, why } from './shared';

export const level3: Scenario = {
  id: 'sales-l3-day', careerId: 'sales', level: 3, title: 'Discovery call', duration: 'day', locale: 'en',
  intro: intro('Call Ramesh, a busy kirana owner. Find out what troubles him before you sell anything.'),
  sessions: [{
    id: 'sales-l3-day-1', label: 'Your day',
    events: [
      event('l3-target', 'morning_target', 0, { target: { count: 1, of: 'demos' }, brief: 'Book 1 demo today. Ramesh answered your message and is free after 3.', pipeline: pipeline('replied', 'contacted', 'contacted') }),
      event('l3-reply', 'prospect_reply', 60, {
        personaId: 'ramesh',
        message: 'You can call after 3. But tell me first, what is it about?',
        question: 'What do you send back before the call?',
        options: [
          { text: 'I want to understand how you run your shop, and see if our billing app could save you time. I will call at 3:15.', points: 100, feedback: 'Clear, honest and about his shop. He knows what to expect.' },
          { text: 'It is a surprise! You will love it.', points: 20, feedback: 'He is busy. A surprise makes him less likely to pick up.' },
          { text: 'Dukaan Khata has billing, udhaar, stock, reports, reminders and much more at only ₹299!', points: 40, feedback: 'True, but it is a list about you. Say what is in it for him.' },
        ],
      }, ['communication'], ['He asked one simple question. Answer that one.']),
      voiceCall('l3-call', 'ramesh', 375),
      crm('l3-crm', 420),
      event('l3-wrap', 'wrap_up', 480, {}),
    ],
  }],
  whyCollege: why('listening', 'communication', 'empathy'),
};
