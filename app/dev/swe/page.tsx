'use client';
// Member 2: replace the mock with `import sweModule from '@/src/sims/swe';`
import { DevHost } from '@/src/contracts/devHost';
import { createMockModule } from '@/src/sims/_mock';

const sweModule = createMockModule('swe');

export default function DevSwePage() {
  return <DevHost module={sweModule} />;
}
