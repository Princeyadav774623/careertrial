import type { Scenario } from '@/contracts';
import { event } from '../events';
import { crm, intro, pipeline, voiceCall, why } from './shared';

export const level4: Scenario = {
  id: 'sales-l4-day', careerId: 'sales', level: 4, title: 'Objection call', duration: 'day', locale: 'en',
  intro: intro('Call Vikram, who already uses another app and sees no reason to switch.'),
  sessions: [{
    id: 'sales-l4-day-1', label: 'Your day',
    events: [
      event('l4-target', 'morning_target', 0, { target: { count: 1, of: 'demos' }, brief: 'Start 1 free trial today. Vikram has five minutes and will push back.', pipeline: pipeline('call_done', 'replied', 'replied') }),
      voiceCall('l4-call', 'vikram', 120),
      crm('l4-crm', 420),
      event('l4-wrap', 'wrap_up', 480, {}),
    ],
  }],
  whyCollege: why('persuasion', 'objection-handling'),
};
