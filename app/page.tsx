'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useDB, useHydrated } from '@/src/platform/hooks';

export default function Root() {
  const hydrated = useHydrated();
  const db = useDB();
  const router = useRouter();
  useEffect(() => {
    if (hydrated) router.replace(db.student ? '/home' : '/onboarding');
  }, [hydrated, db.student, router]);
  return <div className="min-h-dvh" aria-busy="true" />;
}
