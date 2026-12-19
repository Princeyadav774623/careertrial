'use client';
import { DevHost } from '@/contracts/devHost';
import salesModule from '@/sims/sales';

export default function SalesDevPage() {
  return <DevHost module={salesModule} />;
}
