'use client';
import { useState } from 'react';
import { Button, Card } from '@/sims/sales/ui/kit';
import type { PanelProps } from '../panel';
import { product } from '../product';
import { IntroStory } from './IntroStory';
import { PersonaCards } from './PersonaCards';

const words = [
  { word: 'Lead', means: 'Someone who might need what you sell.', example: 'Ramesh runs a kirana store. He may need billing help, so he is a lead.' },
  { word: 'Pitch', means: 'How you explain why it helps them, in a few words.', example: '“You could finish the day’s accounts before you close.”' },
  { word: 'Objection', means: 'A worry that stops them saying yes.', example: '“I don’t have time to learn an app.” It is not a no. It needs a calm answer.' },
];

export function ProductCard() {
  return (
    <Card className="mx-auto max-w-md p-6">
      <h3 className="text-xl font-semibold">{product.name}</h3>
      <p className="text-muted">Billing and stock app for small shops</p>
      <p className="mt-3 text-2xl font-semibold text-accent">{product.price}</p>
      <ul className="mt-5 space-y-4">
        {product.features.map((f) => (
          <li key={f.id}>
            <p className="font-medium">{f.name}</p>
            <p className="text-sm text-muted">{f.text}</p>
          </li>
        ))}
      </ul>
      <blockquote className="mt-5 rounded-xl bg-tile p-4 text-sm">
        “{product.quote.text}”<footer className="mt-1 text-muted">{product.quote.who}</footer>
      </blockquote>
    </Card>
  );
}

const steps = [
  { title: 'A day as a junior sales rep', body: <IntroStory /> },
  {
    title: 'Three words you will use today',
    body: (
      <div className="grid gap-4 md:grid-cols-3">
        {words.map((w) => (
          <Card key={w.word}>
            <h3 className="text-lg font-semibold">{w.word}</h3>
            <p className="mt-1">{w.means}</p>
            <p className="mt-3 text-sm text-muted">{w.example}</p>
          </Card>
        ))}
      </div>
    ),
  },
  { title: 'What you are selling', body: <ProductCard /> },
  { title: 'Who you will talk to', body: <PersonaCards /> },
];

export function ProductIntro({ onDone, onAction }: PanelProps<'product_intro'>) {
  const [step, setStep] = useState(0);
  const last = step === steps.length - 1;
  return (
    <section>
      <h2 className="text-2xl font-semibold tracking-tight">{steps[step].title}</h2>
      <div className="mt-5">{steps[step].body}</div>
      <div className="mt-6 flex gap-3">
        {step > 0 && (
          <Button variant="secondary" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        )}
        <Button
          onClick={() => {
            onAction({ read: steps[step].title });
            if (last) onDone(null);
            else setStep(step + 1);
          }}
        >
          {last ? 'I’m ready' : 'Next'}
        </Button>
      </div>
    </section>
  );
}
