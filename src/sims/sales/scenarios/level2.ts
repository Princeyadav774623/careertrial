import type { Scenario } from '@/contracts';
import { event } from '../events';
import { crm, intro, outreach, pipeline, why } from './shared';

export const level2: Scenario = {
  id: 'sales-l2-day', careerId: 'sales', level: 2, title: 'Cold outreach', duration: 'day', locale: 'en',
  intro: intro('Write a first message to three shop owners who have never heard of you.'),
  sessions: [{
    id: 'sales-l2-day-1', label: 'Your day',
    events: [
      event('l2-target', 'morning_target', 0, { target: { count: 2, of: 'replies' }, brief: 'Get replies from 2 of your 3 shop owners. A reply is the first step to a demo.', pipeline: pipeline('prospect', 'prospect', 'prospect') }),
      outreach('l2-outreach', 30),
      event('l2-follow', 'follow_up', 240, {}, ['writing', 'personalisation'], [
        'Read their last words again and answer them.',
        'A follow-up should add something new, not repeat the first message.',
      ]),
      crm('l2-crm', 420),
      event('l2-wrap', 'wrap_up', 480, {}),
    ],
  }],
  whyCollege: why('writing', 'communication', 'pipeline'),
};
