import type { Scenario } from '@/contracts';
import { event } from '../events';
import { crm, dataQuestion, intro, outreach, pipeline, voiceCall, why } from './shared';

/**
 * The platform runs each day separately and passes no state between them, so every day starts
 * from a fixed pipeline in its morning_target event.
 */
export const week: Scenario = {
  id: 'sales-week', careerId: 'sales', level: 4, title: 'A week in sales', duration: 'week', locale: 'en',
  intro: intro('Five days, three shop owners, one weekly target: 2 demos or trials.'),
  sessions: [
    {
      id: 'sales-week-mon', label: 'Monday',
      events: [
        event('mon-target', 'morning_target', 0, { target: { count: 2, of: 'demos' }, brief: 'Week target: 2 demos or trials. Today, send your first messages.', pipeline: pipeline('prospect', 'prospect', 'prospect') }),
        outreach('mon-outreach', 60),
        crm('mon-crm', 420),
        event('mon-wrap', 'wrap_up', 480, {}),
      ],
    },
    {
      id: 'sales-week-tue', label: 'Tuesday',
      events: [
        event('tue-target', 'morning_target', 0, { target: { count: 2, of: 'demos' }, brief: 'Answer Farida, then follow up with Vikram, who has not replied.', pipeline: pipeline('replied', 'contacted', 'contacted') }),
        dataQuestion('tue-reply', 45),
        event('tue-follow', 'follow_up', 180, { personaId: 'vikram', earlier: 'Hello sir, we have a billing app for shops. Are you interested?' }, ['writing', 'personalisation'], [
          'The first message could have gone to anyone. What do you know about his store?',
          'Ask for something small, like five minutes.',
        ]),
        crm('tue-crm', 420),
        event('tue-wrap', 'wrap_up', 480, {}),
      ],
    },
    {
      id: 'sales-week-wed', label: 'Wednesday',
      events: [
        event('wed-target', 'morning_target', 0, { target: { count: 2, of: 'demos' }, brief: 'Discovery call with Ramesh. Find his problems first.', pipeline: pipeline('replied', 'replied', 'replied') }),
        voiceCall('wed-call', 'ramesh', 375),
        crm('wed-crm', 420),
        event('wed-wrap', 'wrap_up', 480, {}),
      ],
    },
    {
      id: 'sales-week-thu', label: 'Thursday',
      events: [
        event('thu-target', 'morning_target', 0, { target: { count: 2, of: 'demos' }, brief: 'Objection call with Vikram. He already has software.', pipeline: pipeline('call_done', 'replied', 'replied') }),
        voiceCall('thu-call', 'vikram', 120),
        crm('thu-crm', 420),
        event('thu-wrap', 'wrap_up', 480, {}),
      ],
    },
    {
      id: 'sales-week-fri', label: 'Friday',
      events: [
        event('fri-target', 'morning_target', 0, { target: { count: 2, of: 'demos' }, brief: 'Pipeline review. Make the board match what really happened this week.', pipeline: pipeline('call_done', 'replied', 'call_done') }),
        event('fri-reply', 'prospect_reply', 60, {
          personaId: 'ramesh',
          message: 'Tomorrow I can’t do the demo, my son has an exam.',
          question: 'What do you send back?',
          options: [
            { text: 'No problem, all the best to him! Is Monday at 3 better?', points: 100, feedback: 'Kind, and you offered a new time. The demo is still alive.' },
            { text: 'Okay, tell me when you are free.', points: 50, feedback: 'Polite, but now he has to do the work. Offer a time.' },
            { text: 'But you promised!', points: 0, feedback: 'Pressure over a family matter loses trust quickly.' },
          ],
        }, ['empathy', 'communication'], ['What would you want to hear if you had to cancel?']),
        crm('fri-crm', 180, {
          story: ['Ramesh moved his demo to Monday at 3.', 'Farida said: “We have decided not to use any app this year.”', 'Vikram agreed to a free trial at one counter. A trial counts as a demo.'],
          truth: pipeline('demo_booked', 'lost', 'demo_booked'),
        }),
        event('fri-wrap', 'wrap_up', 480, {}),
      ],
    },
  ],
  whyCollege: why('pipeline', 'communication', 'persuasion', 'objection-handling'),
};
