// src/sims/registry.ts — the only place the platform learns about careers.
// Adding a career later = new folder under src/sims/ + one entry here.
import type { CareerModule } from '@/src/contracts';
import sweModule from './swe';
import salesModule from './sales';

export const modules: CareerModule[] = [sweModule, salesModule];

export default modules;
