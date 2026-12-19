// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Activity } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import Onboarding from '@/app/onboarding/page';
import { store } from './store';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

afterEach(() => {
  cleanup();
  store.reset();
});

// Next keeps a visited page mounted but hidden, so its state is still there on the next visit.
it('starts at step 1 again when the student comes back to change answers', async () => {
  const page = (mode: 'visible' | 'hidden') => (
    <Activity mode={mode}>
      <Onboarding />
    </Activity>
  );
  store.saveStudent({ cls: 10, locale: 'en', careers: ['swe'], mode: 'day' });
  const { rerender } = render(page('visible'));
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(await screen.findByText('Which language do you prefer?')).toBeTruthy();

  rerender(page('hidden'));
  rerender(page('visible'));
  expect(await screen.findByText('Which class are you in?')).toBeTruthy();
});
