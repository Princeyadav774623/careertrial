import modules from '@/src/sims/registry';
import type { CareerId, CareerModule } from '@/src/contracts';

export const allModules = modules;
export function getModule(id: string): CareerModule | undefined {
  return modules.find((m) => m.careerId === (id as CareerId));
}
export function findScenario(scenarioId: string) {
  for (const m of modules) {
    const s = m.scenarios.find((x) => x.id === scenarioId);
    if (s) return { module: m, scenario: s };
  }
  return undefined;
}
