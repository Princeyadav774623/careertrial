import { Suspense } from 'react';
import { Guard } from '@/src/platform/components/Guard';
import { BottomNav } from '@/src/platform/components/BottomNav';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <Guard>
      <div className="mx-auto min-h-dvh max-w-2xl px-4 pb-24 pt-4">{children}</div>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </Guard>
  );
}
