'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useDB } from '@/src/platform/hooks';
import { allModules } from '@/src/platform/registry';

export default function CareersIndex() {
  const db = useDB();
  const router = useRouter();
  useEffect(() => {
    const first = db.student?.careers[0] ?? allModules[0]?.careerId;
    if (first) router.replace(`/careers/${first}`);
  }, [db.student, router]);
  return null;
}
