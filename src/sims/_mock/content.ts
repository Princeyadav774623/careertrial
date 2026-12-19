// Mock content for the platform's stand-in module. Owned by Member 1; delete once real modules land.
import type { CareerId, WhyCollegeLink } from '@/src/contracts';

export interface MockOption {
  label: string;
  score: number; // 0–100
  note: string; // what the student did, plain sentence
  feedback: string; // what happens next in the sim
}

export interface MockEventSeed {
  key: string;
  type: string;
  from: string;
  prompt: string;
  skills: string[];
  hints: string[];
  options: MockOption[];
}

export interface MockLevelSeed {
  level: number;
  title: string;
  brief: string;
  events: string[]; // event keys
}

export interface MockCareerSeed {
  careerId: CareerId;
  displayName: string;
  tagline: string;
  role: string;
  company: string;
  pool: MockEventSeed[];
  levels: MockLevelSeed[];
  whyCollege: WhyCollegeLink[];
}

export const MOCK_CAREERS: Record<CareerId, MockCareerSeed> = {
  swe: {
    careerId: 'swe',
    displayName: 'Software Engineer',
    tagline: 'Ship features, fix production, deploy',
    role: 'Junior software engineer',
    company: 'ChaiCart',
    whyCollege: [
      { skill: 'debugging', subject: 'Programming Fundamentals', where: 'B.Tech CSE, Year 1', note: 'Reading errors and tracing code step by step is the first thing you practise.' },
      { skill: 'reading-code', subject: 'Data Structures', where: 'B.Tech CSE, Year 2', note: 'Knowing how lists and maps work helps you read other people’s code fast.' },
      { skill: 'communication', subject: 'Software Engineering', where: 'B.Tech CSE, Year 3', note: 'Team projects teach you to write clear updates and ask good questions.' },
      { skill: 'systems-thinking', subject: 'Operating Systems & Networks', where: 'B.Tech CSE, Year 2–3', note: 'Why servers slow down or crash is taught here.' },
      { skill: 'planning', subject: 'Software Project Management', where: 'B.Tech CSE, Year 4', note: 'Breaking work into steps and estimating time.' },
      { skill: 'testing', subject: 'Software Testing', where: 'B.Tech CSE, Year 3', note: 'Writing checks that catch bugs before users do.' },
    ],
    pool: [
      {
        key: 'bug-report', type: 'pm_message', from: 'Priya (Product Manager)',
        prompt: 'Customers say the “Add to cart” button shows the wrong price for masala chai. Where do you start?',
        skills: ['debugging', 'reading-code'],
        hints: ['A bug is when the app does something different from what we expect. Start by seeing it happen yourself.', 'Try to reproduce it: open the page and click the button with the same item.'],
        options: [
          { label: 'Reproduce it on my screen first', score: 95, note: 'Reproduced the bug before changing anything.', feedback: 'You see it: ₹40 shows as ₹4. Now you know exactly what to look for.' },
          { label: 'Rewrite the whole cart page', score: 30, note: 'Chose to rewrite the cart page instead of finding the cause.', feedback: 'Priya: “That might take a week… can we find the actual cause first?”' },
          { label: 'Ask Priya for a screenshot and the item name', score: 75, note: 'Asked the PM for more detail about the bug.', feedback: 'Priya sends a screenshot. Helpful! You still need to see it yourself.' },
        ],
      },
      {
        key: 'code-read', type: 'code', from: 'Code editor',
        prompt: 'You find: price = item.paise / 100 / 10. Prices are stored in paise. What is wrong?',
        skills: ['reading-code', 'debugging'],
        hints: ['100 paise make 1 rupee.', 'Count how many times the price is divided.'],
        options: [
          { label: 'It divides by 10 one extra time', score: 100, note: 'Spotted the extra division by 10.', feedback: 'Correct. ₹40 became ₹4 because of that extra “/ 10”.' },
          { label: 'Paise should be multiplied by 100', score: 20, note: 'Thought paise should be multiplied, which is the wrong direction.', feedback: 'That would make ₹40 into ₹4,00,000. Try again in your head.' },
          { label: 'Nothing is wrong here', score: 10, note: 'Did not spot the problem in the line.', feedback: 'The bug is still there. Your mentor can give a hint.' },
        ],
      },
      {
        key: 'standup', type: 'chat', from: 'Team standup',
        prompt: 'Standup! Your lead asks for a one-line update. Which do you post?',
        skills: ['communication'],
        hints: ['A good update says what you did, what is next and if anything is blocking you.'],
        options: [
          { label: 'Fixed the price bug, adding a test next, no blockers', score: 95, note: 'Gave a clear done / next / blockers update.', feedback: 'Lead: “Perfect, thanks!”' },
          { label: 'Working on stuff', score: 25, note: 'Gave a vague update.', feedback: 'Lead: “Which stuff? Can you be specific?”' },
          { label: 'A long paragraph about every file you opened', score: 50, note: 'Gave a very long update.', feedback: 'Lead: “Thanks, maybe shorter next time.”' },
        ],
      },
      {
        key: 'write-test', type: 'code', from: 'Code editor',
        prompt: 'Before you deploy, how do you make sure this bug never comes back?',
        skills: ['testing'],
        hints: ['Deploy means sending your change to the live app that customers use.', 'A test is small code that checks other code automatically.'],
        options: [
          { label: 'Add a test: 4000 paise shows ₹40', score: 95, note: 'Wrote an automatic test for the fix.', feedback: 'The test passes. Future changes can’t silently break it.' },
          { label: 'Just be careful next time', score: 20, note: 'Relied on being careful instead of a test.', feedback: 'Your mentor smiles: “Everyone says that…”' },
          { label: 'Check it once by hand', score: 55, note: 'Checked the fix by hand once.', feedback: 'It works today. Will someone remember to check tomorrow?' },
        ],
      },
      {
        key: 'alert', type: 'alert', from: 'Monitoring alert',
        prompt: 'ALERT: checkout errors jumped from 0.1% to 12% right after today’s deploy. What first?',
        skills: ['systems-thinking', 'debugging'],
        hints: ['Production means the live app real customers are using right now.', 'If something broke right after a change, undoing the change is often fastest.'],
        options: [
          { label: 'Roll back the deploy, then investigate', score: 95, note: 'Rolled back first to protect customers, then investigated.', feedback: 'Errors drop to 0.1% in two minutes. Now you have time to think.' },
          { label: 'Debug live while errors continue', score: 45, note: 'Started debugging while customers kept seeing errors.', feedback: 'You find a clue, but 600 orders failed meanwhile.' },
          { label: 'Wait to see if it fixes itself', score: 10, note: 'Waited instead of acting on the alert.', feedback: 'It doesn’t. Your lead calls you.' },
        ],
      },
      {
        key: 'incident-update', type: 'chat', from: '#incident channel',
        prompt: 'Support asks what to tell customers. You write:',
        skills: ['communication'],
        hints: ['Keep it short, honest and say when the next update comes.'],
        options: [
          { label: 'Checkout had errors 2:10–2:14, fixed now, no payments lost. More by 4 pm.', score: 95, note: 'Wrote a short, honest incident update with times.', feedback: 'Support copies it straight to customers.' },
          { label: 'A null pointer in the payment service caused a 500', score: 40, note: 'Used technical words support could not pass on.', feedback: 'Support: “Um… what do I tell customers?”' },
          { label: 'Not my problem', score: 0, note: 'Did not help support.', feedback: 'The channel goes quiet.' },
        ],
      },
      {
        key: 'plan-release', type: 'pm_message', from: 'Priya (Product Manager)',
        prompt: 'We want UPI autopay by Friday. How do you plan it?',
        skills: ['planning', 'communication'],
        hints: ['Break big work into small pieces you can finish in a day.'],
        options: [
          { label: 'Split into 4 small tasks, flag the risky one early', score: 95, note: 'Broke the feature into small tasks and named the risk.', feedback: 'Priya: “Great, let’s start with the risky one.”' },
          { label: 'Promise Friday and start coding', score: 45, note: 'Promised a date without a plan.', feedback: 'Thursday night looks scary.' },
          { label: 'Say it’s impossible', score: 20, note: 'Refused without exploring options.', feedback: 'Priya: “What could we do by Friday?”' },
        ],
      },
      {
        key: 'review', type: 'code_review', from: 'Pull request from Arjun',
        prompt: 'Arjun’s code works but has no tests and a confusing variable “x2”. Your review comment:',
        skills: ['reading-code', 'communication', 'testing'],
        hints: ['Code review is when teammates read each other’s code before it goes live. Be kind and specific.'],
        options: [
          { label: 'Nice work! Could we rename x2 to totalPaise and add one test?', score: 95, note: 'Gave kind, specific review feedback.', feedback: 'Arjun: “Good call, updating now.”' },
          { label: 'Approve without reading', score: 20, note: 'Approved without reviewing.', feedback: 'A bug slips through next week.' },
          { label: 'This is bad.', score: 15, note: 'Left a harsh, unclear comment.', feedback: 'Arjun feels bad and doesn’t know what to change.' },
        ],
      },
    ],
    levels: [
      { level: 1, title: 'First day: fix a price bug', brief: 'You just joined ChaiCart. Your lead gives you a small, real bug to fix with lots of help.', events: ['bug-report', 'code-read', 'standup'] },
      { level: 2, title: 'Make it stick: test and ship', brief: 'Fix it properly, prove it with a test and tell the team.', events: ['code-read', 'write-test', 'review'] },
      { level: 3, title: 'Production is on fire', brief: 'Something broke after a deploy and customers are affected.', events: ['alert', 'incident-update', 'write-test'] },
      { level: 4, title: 'Own a feature', brief: 'Plan, review and ship a feature with less help.', events: ['plan-release', 'review', 'alert'] },
    ],
  },
  sales: {
    careerId: 'sales',
    displayName: 'Sales Executive',
    tagline: 'Find leads, make calls, close deals',
    role: 'Sales associate',
    company: 'Kirana Connect',
    whyCollege: [
      { skill: 'communication', subject: 'Business Communication', where: 'BBA, Year 1', note: 'How to speak and write clearly to customers.' },
      { skill: 'listening', subject: 'Consumer Behaviour', where: 'BBA / MBA Marketing', note: 'Why people buy and what they really need.' },
      { skill: 'objection-handling', subject: 'Sales & Distribution Management', where: 'BBA, Year 2–3', note: 'Handling “too expensive” and “not now” calmly.' },
      { skill: 'research', subject: 'Marketing Research', where: 'BBA, Year 2', note: 'Finding and qualifying the right customers.' },
      { skill: 'numbers', subject: 'Business Mathematics', where: 'BBA / B.Com, Year 1', note: 'Discounts, margins and targets are everyday maths.' },
      { skill: 'planning', subject: 'Principles of Management', where: 'BBA, Year 1', note: 'Planning your week and following up on time.' },
    ],
    pool: [
      {
        key: 'pick-lead', type: 'crm', from: 'CRM',
        prompt: 'Your CRM shows three shops. You have time for one call. Who do you call first?',
        skills: ['research'],
        hints: ['A lead is a person or shop that might buy. A CRM is the app where sales teams keep track of them.', 'Look for the lead who showed interest recently.'],
        options: [
          { label: 'Sharma General Store: asked for a demo yesterday', score: 95, note: 'Picked the lead who showed recent interest.', feedback: 'Good pick. Warm leads are easier to talk to.' },
          { label: 'A random shop from Google Maps', score: 40, note: 'Picked a cold lead with no prior interest.', feedback: 'They might be interested… but they never asked.' },
          { label: 'The shop that said “no” last week', score: 20, note: 'Called a lead that had just declined.', feedback: 'They sound annoyed.' },
        ],
      },
      {
        key: 'open-call', type: 'call', from: 'Call: Mr. Sharma',
        prompt: 'Mr. Sharma picks up: “Haan, who is this?” You say:',
        skills: ['communication'],
        hints: ['Say who you are, why you’re calling and ask if it’s a good time.'],
        options: [
          { label: 'Namaste, I’m from Kirana Connect. You asked for a demo. Is now a good time?', score: 95, note: 'Opened the call politely with a clear reason.', feedback: 'Mr. Sharma: “Haan, 5 minutes, bolo.”' },
          { label: 'Start listing all 20 features', score: 30, note: 'Jumped into features without an introduction.', feedback: 'Mr. Sharma: “Wait, who are you?”' },
          { label: 'Ask how much he can pay', score: 15, note: 'Asked about money before building trust.', feedback: 'He gets suspicious.' },
        ],
      },
      {
        key: 'discover', type: 'call', from: 'Call: Mr. Sharma',
        prompt: 'What do you ask to understand his shop?',
        skills: ['listening'],
        hints: ['Open questions start with what, how or why. They get people talking.'],
        options: [
          { label: 'What takes most of your time when managing stock?', score: 95, note: 'Asked an open question about his problems.', feedback: '“Counting stock every night, 2 hours!” Now you know his pain.' },
          { label: 'Do you want our app? Yes or no?', score: 25, note: 'Asked a yes/no question too early.', feedback: '“Abhi nahi.” The conversation stalls.' },
          { label: 'Talk about yourself for a while', score: 20, note: 'Talked more than listened.', feedback: 'He checks his phone.' },
        ],
      },
      {
        key: 'objection-price', type: 'call', from: 'Call: Mr. Sharma',
        prompt: '“₹499 a month? Too expensive for a small shop.” You reply:',
        skills: ['objection-handling', 'numbers'],
        hints: ['An objection is a reason the customer gives for not buying. Don’t argue, understand it first.', 'Link the price to something he told you, like time saved.'],
        options: [
          { label: 'You said stock-counting takes 2 hours nightly. This saves most of that, about ₹16 a day.', score: 95, note: 'Linked the price to his own problem and broke it down per day.', feedback: '“Hmm, ₹16 a day… that’s less than my chai.”' },
          { label: 'Okay, I’ll give 70% off', score: 35, note: 'Gave a big discount immediately.', feedback: 'He agrees, but your manager won’t be happy.' },
          { label: 'It’s not expensive, you’re wrong', score: 5, note: 'Argued with the customer.', feedback: 'He hangs up.' },
        ],
      },
      {
        key: 'follow-up', type: 'crm', from: 'CRM',
        prompt: 'He says “Call me next week.” What do you do now?',
        skills: ['planning'],
        hints: ['Follow-up is calling back when you promised. Most deals are lost by forgetting.'],
        options: [
          { label: 'Log notes and set a reminder for Tuesday 11 am', score: 95, note: 'Logged notes and scheduled the follow-up.', feedback: 'Your manager sees the note and nods.' },
          { label: 'Remember it in my head', score: 30, note: 'Did not record the follow-up.', feedback: 'Next week, 40 other calls… did you remember?' },
          { label: 'Call again in 10 minutes', score: 15, note: 'Called back too soon.', feedback: 'He doesn’t pick up.' },
        ],
      },
      {
        key: 'manager-target', type: 'chat', from: 'Neha (Sales Manager)',
        prompt: 'Neha: “You’re at 6 of 10 sign-ups this month, with 5 days left. Plan?”',
        skills: ['planning', 'numbers'],
        hints: ['Work backwards from the target: how many calls lead to one sign-up?'],
        options: [
          { label: '1 in 5 calls signs up, so ~20 calls, 4 a day. Warm leads first.', score: 95, note: 'Worked out a call plan from the target.', feedback: 'Neha: “Clear plan. Go!”' },
          { label: 'I’ll try my best', score: 35, note: 'Gave no concrete plan.', feedback: 'Neha: “What does that look like day by day?”' },
          { label: 'Targets are unfair', score: 10, note: 'Pushed back without a plan.', feedback: 'Neha sighs.' },
        ],
      },
      {
        key: 'close', type: 'call', from: 'Call: Mrs. Iyer',
        prompt: 'Mrs. Iyer liked the demo and has no more questions. You say:',
        skills: ['communication', 'objection-handling'],
        hints: ['Closing means asking clearly for the decision.'],
        options: [
          { label: 'Shall I set it up for you today? Takes 10 minutes.', score: 95, note: 'Asked clearly for the decision.', feedback: '“Haan, let’s do it.” First sign-up!' },
          { label: 'Wait for her to say something', score: 30, note: 'Did not ask for the decision.', feedback: 'An awkward silence. “Okay… bye?”' },
          { label: 'Pressure her: offer ends in 5 minutes!', score: 20, note: 'Used pressure to close.', feedback: 'She feels pushed and says she’ll think.' },
        ],
      },
      {
        key: 'lost-deal', type: 'chat', from: 'Self-reflection',
        prompt: 'A deal you worked on for 2 weeks just said no. Next step?',
        skills: ['listening', 'planning'],
        hints: ['Rejection is normal in sales. What can you learn from it?'],
        options: [
          { label: 'Ask politely why, note it, move to the next lead', score: 95, note: 'Asked for the reason and moved on.', feedback: '“Price was fine, but we need Tamil support.” Useful for the team!' },
          { label: 'Keep calling them daily', score: 20, note: 'Kept pushing after a clear no.', feedback: 'They block your number.' },
          { label: 'Take the rest of the day off upset', score: 30, note: 'Stopped working after the rejection.', feedback: 'Tomorrow is a new day, but today’s calls didn’t happen.' },
        ],
      },
    ],
    levels: [
      { level: 1, title: 'First day: your first call', brief: 'You just joined Kirana Connect. Your manager helps you pick a lead and make one friendly call.', events: ['pick-lead', 'open-call', 'discover'] },
      { level: 2, title: '“Too expensive!”', brief: 'Handle the most common objection and follow up properly.', events: ['discover', 'objection-price', 'follow-up'] },
      { level: 3, title: 'Month-end target', brief: 'You are behind target. Plan your week and close.', events: ['manager-target', 'close', 'follow-up'] },
      { level: 4, title: 'Your own territory', brief: 'Win some, lose some, and keep going with less help.', events: ['pick-lead', 'objection-price', 'lost-deal'] },
    ],
  },
};

export const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
