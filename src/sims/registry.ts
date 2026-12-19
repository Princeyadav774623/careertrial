// src/sims/registry.ts — the only place the platform learns about careers.
// Swapping a mock for a real module is a one-line change per career:
//   import sweModule from './swe';      then replace createMockModule('swe') with sweModule
//   import salesModule from './sales';  then replace createMockModule('sales') with salesModule
// Adding a third career later = new folder under src/sims/ + one entry here.
import type { CareerModule } from '@/src/contracts';
import { createMockModule } from './_mock';

export const modules: CareerModule[] = [createMockModule('swe'), createMockModule('sales')];

export default modules;
