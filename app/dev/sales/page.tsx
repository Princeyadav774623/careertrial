'use client';
// Member 3: replace the mock with `import salesModule from '@/src/sims/sales';`
import { DevHost } from '@/src/contracts/devHost';
import { createMockModule } from '@/src/sims/_mock';

const salesModule = createMockModule('sales');

export default function DevSalesPage() {
  return <DevHost module={salesModule} />;
}
