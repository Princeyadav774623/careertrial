import type { Scenario } from '@/contracts';
import { event } from '../events';
import { dataQuestion, intro, pipeline, why } from './shared';

export const level1: Scenario = {
  id: 'sales-l1-day', careerId: 'sales', level: 1, title: 'Know your customer', duration: 'day', locale: 'en',
  intro: intro('It is your first day. Learn the product and the three shop owners you will talk to.'),
  sessions: [{
    id: 'sales-l1-day-1', label: 'Your day',
    events: [
      event('l1-target', 'morning_target', 0, { target: null, brief: 'No selling today. Learn the product, meet your customers on paper, and answer one message.', pipeline: pipeline('prospect', 'prospect', 'prospect') }),
      event('l1-intro', 'product_intro', 15, {}, ['product-knowledge'], [
        'Read one card at a time. Each card is one problem the app solves for a shop owner.',
        'Ask yourself: which part of a shopkeeper\'s day does this save time on?',
      ]),
      event('l1-match', 'match_quiz', 60, {}, ['product-knowledge', 'empathy'], [
        'Ask: is this about making the bill, remembering who owes, or what is on the shelf?',
        'Anything with dates or things finishing is about stock.',
      ]),
      dataQuestion('l1-reply', 150),
      event('l1-wrap', 'wrap_up', 480, {}),
    ],
  }],
  whyCollege: why('product-knowledge', 'empathy'),
};
