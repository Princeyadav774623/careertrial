import type { Persona, PersonaId } from '../types';
import { farida } from './farida';
import { ramesh } from './ramesh';
import { vikram } from './vikram';

export const personas: Record<PersonaId, Persona> = { ramesh, farida, vikram };
export const personaIds: PersonaId[] = ['ramesh', 'farida', 'vikram'];
