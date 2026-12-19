'use client';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useDB, useHydrated } from '../hooks';

/** Sends new students to onboarding. Children always render (so Next can validate the segment)
 *  but stay hidden until localStorage is read and a student exists. */
export function Guard({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const db = useDB();
  const router = useRouter();
  useEffect(() => {
    if (hydrated && !db.student) router.replace('/onboarding');
  }, [hydrated, db.student, router]);
  useEffect(() => {
    if (db.student) document.documentElement.lang = db.student.locale;
  }, [db.student]);
  const ready = hydrated && !!db.student;
  return (
    <div hidden={!ready} aria-busy={!ready}>
      {children}
    </div>
  );
}
